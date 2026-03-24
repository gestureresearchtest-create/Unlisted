import { Queue, Worker, QueueEvents } from 'bullmq';
import IORedis from 'ioredis';
import axios from 'axios';
import { AppDataSource } from '../utils/database';
import { Company } from '../models/Company';
import { ProbeRawData, MappingStatus } from '../models/ProbeRawData';
import ProbeService from './ProbeService';

// ── Redis connection ───────────────────────────────────────────────────────────
const redisConnection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: null,
});

// ── Queue & Events ─────────────────────────────────────────────────────────────
export const probeQueue = new Queue('probe-fetch-queue', { connection: redisConnection as any });
export const probeQueueEvents = new QueueEvents('probe-fetch-queue', { connection: redisConnection as any });

// ── Repository helpers (lazy — called after DB is ready) ──────────────────────
const companyRepo  = () => AppDataSource.getRepository(Company);
const rawDataRepo  = () => AppDataSource.getRepository(ProbeRawData);

// ── Worker ────────────────────────────────────────────────────────────────────
/**
 * Each job carries { cin: string }.
 *
 * The worker does THREE things in order:
 *   1. Fetch raw JSON from Probe API
 *   2. Save the raw JSON to probe_raw_data table (always, even on failure)
 *   3. Map + upsert into companies table
 *
 * If step 3 fails (mapping bug), mappingStatus = FAILED on the raw record.
 * We can re-run mapping later without calling Probe API again.
 */
export const probeWorker = new Worker('probe-fetch-queue', async job => {
    const { cin } = job.data as { cin: string };
    if (!cin) throw new Error('No CIN provided in job data');

    const apiKey     = process.env.PROBE_API_KEY    || 'mRJtOUZZ8c5QODn4hZ1Eo76135ANVcxE2wEfegyn';
    const apiVersion = process.env.PROBE_API_VERSION || '1.3';
    const baseUrl    = process.env.PROBE_API_URL     || 'https://api.probe42.in';

    console.log(`[Probe] ▶ Fetching CIN: ${cin}`);

    // ─── STEP 1: Fetch raw from Probe API ──────────────────────────────────────
    let statusCode = 0;
    let rawPayload: any = null;

    try {
        const response = await axios.get(
            `${baseUrl}/probe_pro_sandbox/companies/${cin}/comprehensive-details`,
            {
                headers: {
                    'x-api-key':      apiKey,
                    'x-api-version':  apiVersion,
                    'Accept':         'application/json',
                },
                // Don't throw on non-2xx — we want to store error responses too
                validateStatus: () => true,
                timeout: 15000,
            }
        );
        statusCode  = response.status;
        rawPayload  = response.data;
    } catch (networkErr: any) {
        // Network-level failure (DNS, timeout) — throw so BullMQ retries
        throw new Error(`Network error for CIN ${cin}: ${networkErr.message}`);
    }

    // ─── STEP 2: Persist raw payload ───────────────────────────────────────────
    const isSuccess = statusCode === 200;

    const rawRecord = rawDataRepo().create({
        cin,
        fetchedAt:     new Date(),
        apiVersion,
        statusCode,
        rawPayload:    rawPayload || {},
        mappingStatus: isSuccess ? MappingStatus.PENDING : MappingStatus.FAILED,
        mappingError:  isSuccess
            ? null
            : `Probe returned HTTP ${statusCode}: ${JSON.stringify(rawPayload).substring(0, 400)}`,
    });

    await rawDataRepo().save(rawRecord);

    if (!isSuccess) {
        // Log and return — don't throw so we don't burn retries on a real 404
        console.warn(`[Probe] ⚠ HTTP ${statusCode} for CIN ${cin}. Raw record saved (id=${rawRecord.id})`);
        return { cin, success: false, statusCode, rawId: rawRecord.id };
    }

    console.log(`[Probe] ✅ Fetched CIN ${cin} (HTTP 200) — raw saved (id=${rawRecord.id})`);

    // ─── STEP 3: Map raw payload → companies table ──────────────────────────────
    try {
        const mapped = ProbeService.mapRawToCompanySchema(rawPayload);

        const saved = await (async () => {
            let company = await companyRepo().findOneBy({ cin });
            if (!company) {
                company = companyRepo().create({ cin, status: 'DRAFT' as any });
            }

            // ── Smart merge: fill empty fields only, never overwrite Ops edits ──
            const fill = <T>(existing: T, incoming: T): T =>
                (existing === null || existing === undefined || existing === '' || (Array.isArray(existing) && (existing as any[]).length === 0))
                    ? incoming
                    : existing;

            // Identity (1A)
            company.name        = fill(company.name,        mapped.name);
            company.cin         = fill(company.cin,         mapped.cin);
            company.website     = fill(company.website,     mapped.website);
            company.statusBadge = fill(company.statusBadge, (mapped as any).statusBadge);


            // Ops metadata
            company.city              = fill(company.city,              mapped.city);
            company.state             = fill(company.state,             mapped.state);
            company.registeredAddress = fill(company.registeredAddress, mapped.registeredAddress);
            company.roc               = fill(company.roc,              mapped.roc);
            company.authorizedCapital = fill(company.authorizedCapital, mapped.authorizedCapital);
            company.foundedYear       = fill(company.foundedYear,       mapped.foundedYear);
            if (!company.paidUpCapital && mapped.paidUpCapital)
                company.paidUpCapital = typeof mapped.paidUpCapital === 'number'
                    ? mapped.paidUpCapital : parseFloat(mapped.paidUpCapital as string);
            if (!company.faceValue && mapped.faceValue)
                company.faceValue = mapped.faceValue;

            // Business (1B)
            company.description = fill(company.description, mapped.description);
            company.sector      = fill(company.sector,      mapped.sector);
            company.subSector   = fill(company.subSector,   mapped.subSector);
            company.directors   = fill(company.directors,   mapped.directors);

            // Governance (2B)
            company.auditorName    = fill(company.auditorName,    mapped.auditorName);
            company.boardStructure = fill(company.boardStructure, mapped.boardStructure);

            // Scores (2C) — never overwrite manual score entries
            if (!company.scores || Object.values(company.scores).every(v => !v)) {
                company.scores = mapped.scores;
            }

            // Financials (3A + 3B)
            if (mapped.financials) {
                const cur: any = company.financials || {};
                company.financials = {
                    pnl:             fill(cur.pnl,             mapped.financials.pnl),
                    balanceSheet:    fill(cur.balanceSheet,    mapped.financials.balanceSheet),
                    cashFlow:        fill(cur.cashFlow,        mapped.financials.cashFlow),
                    ratios:          fill(cur.ratios,          mapped.financials.ratios),
                    relatedParties:  fill(cur.relatedParties,  mapped.financials.relatedParties),
                    financialParams: mapped.financials.financialParams,   // always overwrite — comes from financial_parameters[]
                } as any;
            }


            // Cap Table (6A/6B)
            if (mapped.shareholders) {
                company.shareholders = fill(company.shareholders, mapped.shareholders as any);
            }

            // IPO Details / Funding Rounds (6C)
            if (mapped.ipoDetails?.fundingRounds?.length > 0) {
                const cur: any = company.ipoDetails || {};
                company.ipoDetails = {
                    ...cur,
                    fundingRounds: fill(cur.fundingRounds, mapped.ipoDetails.fundingRounds),
                } as any;
            }

            // MCA Documents (8A)
            if (mapped.documents?.length > 0) {
                company.documents = fill(company.documents, mapped.documents);
            }

            // Peer comparison & key indicators (stored as extras in jsonb cols)
            if (mapped.peerComparison) {
                company.marketPeers = fill(company.marketPeers, mapped.peerComparison as any);
            }

            return companyRepo().save(company);
        })();

        // Update raw record — mark as successfully mapped
        rawRecord.mappingStatus   = MappingStatus.MAPPED;
        rawRecord.mappedCompanyId = saved.id;
        await rawDataRepo().save(rawRecord);

        console.log(`[Probe] 🎉 CIN ${cin} → company upserted (id=${saved.id})`);
        return { cin, success: true, companyId: saved.id, rawId: rawRecord.id };

    } catch (mappingErr: any) {
        // Mapping failed — store the error, then re-throw so BullMQ retries
        rawRecord.mappingStatus = MappingStatus.FAILED;
        rawRecord.mappingError  = `Mapping error: ${mappingErr.message}`;
        await rawDataRepo().save(rawRecord);

        console.error(`[Probe] ❌ Mapping failed for CIN ${cin}: ${mappingErr.message}`);
        throw mappingErr;
    }

}, {
    connection: redisConnection as any,

    // Rate limit: max 2 Probe API calls per second (safe for sandbox tier)
    limiter: {
        max:      2,
        duration: 1000,
    },

    // Process one job at a time (pairs with limiter for predictable throughput)
    concurrency: 1,
});

// ── Worker lifecycle events ───────────────────────────────────────────────────
probeWorker.on('completed', job => {
    const r = job.returnvalue;
    if (r?.success) {
        console.log(`[Queue] ✅ Done: ${r.cin} → companyId ${r.companyId}`);
    } else {
        console.log(`[Queue] ⚠ Done (no data): ${r?.cin} — HTTP ${r?.statusCode}`);
    }
});

probeWorker.on('failed', (job, err) => {
    console.error(`[Queue] ❌ Failed: ${job?.data?.cin} — ${err.message}`);
});
