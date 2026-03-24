import { Request, Response } from 'express';
import { AppDataSource } from '../utils/database';
import { Company, CompanyStatus } from '../models/Company';
import { CompanyUpdate, UpdateType, UpdateVisibility } from '../models/CompanyUpdate';
import { AuthRequest } from '../middleware/auth';
import { UserRole } from '../models/User';
import { Subscription, SubscriptionStatus } from '../models/Subscription';
import { AuditLog } from '../models/AuditLog';

const companyRepo = AppDataSource.getRepository(Company);
const updateRepo = AppDataSource.getRepository(CompanyUpdate);
const subRepo = AppDataSource.getRepository(Subscription);
const auditRepo = AppDataSource.getRepository(AuditLog);

export class CompanyController {

    private async isPremium(req: AuthRequest): Promise<boolean> {
        if (!req.user) return false;

        // Admins and Ops are always premium
        if ([UserRole.ADMIN, UserRole.OPS, UserRole.PREMIUM].includes(req.user.role)) {
            return true;
        }

        // Check active subscription in database
        const activeSub = await subRepo.findOne({
            where: { userId: req.user.id, status: SubscriptionStatus.ACTIVE }
        });

        return !!activeSub;
    }

    // GET /companies — All PUBLISHED companies for investors
    async listPublished(req: AuthRequest, res: Response): Promise<void> {
        try {
            const isPremium = await this.isPremium(req);
            const companies = await companyRepo.find({
                where: { status: CompanyStatus.PUBLISHED },
                order: { publishedAt: 'DESC' },
            });

            // Strip sensitive fields for list view if not premium
            const sanitized = companies.map(c => {
                const { financials, shareholders, ...rest } = c;
                return isPremium ? c : rest;
            });

            res.json({ companies: sanitized });
        } catch (err) {
            res.status(500).json({ error: 'Failed to list companies' });
        }
    }

    // GET /companies/:id — Single company detail with updates
    async getById(req: AuthRequest, res: Response): Promise<void> {
        try {
            const isPremium = await this.isPremium(req);
            const role = req.user?.role;
            const isOpsOrAdmin = role === UserRole.OPS || role === UserRole.ADMIN;

            const company = await companyRepo.findOne({
                where: isOpsOrAdmin
                    ? { id: req.params.id }
                    : { id: req.params.id, status: CompanyStatus.PUBLISHED },
                relations: ['updates'],
            });

            if (!company) { res.status(404).json({ error: 'Company not found' }); return; }

            // Gating logic based on User Tier
            if (!isPremium) {
                // Free user (req.user exists but isPremium=false)
                // They can see financials (already there), but cannot see Cap Table, Docs, Order Book.
                company.shareholders = [];
                // Any other sensitive array like docs or orderBook should be stripped here if added to schema

                // Guest (req.user is undefined)
                if (!req.user) {
                    // Guests cannot see Financials either.
                    company.financials = [];
                    // Hide any other detailed metrics you want behind the login wall here
                }
            }

            res.json({ company, isPremium, userTier: isPremium ? 'premium' : (req.user ? 'free' : 'anonymous') });
        } catch (err) {
            res.status(500).json({ error: 'Failed to get company' });
        }
    }

    // GET /ops/companies — All companies (any status) for Ops/Admin
    async listAll(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { search, status } = req.query;
            const qb = companyRepo.createQueryBuilder('c')
                .orderBy('c.updatedAt', 'DESC');

            if (status && status !== 'ALL') {
                qb.andWhere('c.status = :status', { status });
            }
            if (search) {
                qb.andWhere('(c.name ILIKE :s OR c.cin ILIKE :s)', { s: `%${search}%` });
            }

            const companies = await qb.getMany();
            res.json({ companies });
        } catch (err) {
            res.status(500).json({ error: 'Failed to list companies' });
        }
    }

    // POST /ops/companies — Create company (manual entry)
    async create(req: AuthRequest, res: Response): Promise<void> {
        try {
            const company = companyRepo.create({
                ...req.body,
                status: CompanyStatus.DRAFT,
            });
            await companyRepo.save(company);
            res.status(201).json({ company, message: 'Company saved as draft' });
        } catch (err: any) {
            if (err.code === '23505') { // unique_violation
                res.status(409).json({ error: 'A company with this CIN already exists' });
            } else {
                res.status(500).json({ error: 'Failed to create company', detail: err.message });
            }
        }
    }

    // PATCH /ops/companies/:id — Update company data
    async update(req: AuthRequest, res: Response): Promise<void> {
        try {
            const company = await companyRepo.findOneBy({ id: req.params.id });
            if (!company) { res.status(404).json({ error: 'Company not found' }); return; }

            const wasPublished = company.status === CompanyStatus.PUBLISHED;
            const b = req.body;

            // ── Map & whitelist every field that exists on the Company entity ────────────
            const allowed: Partial<Company> = {};

            // Scalar strings
            if (b.name             !== undefined) allowed.name             = b.name;
            if (b.cin              !== undefined) allowed.cin              = b.cin;
            if (b.pan              !== undefined) allowed.pan              = b.pan || null;
            if (b.sector           !== undefined) allowed.sector           = b.sector   || null;
            if (b.subSector        !== undefined) allowed.subSector        = b.subSector || null;
            if (b.city             !== undefined) allowed.city             = b.city     || null;
            if (b.state            !== undefined) allowed.state            = b.state    || null;
            if (b.website          !== undefined) allowed.website          = b.website  || null;
            if (b.description      !== undefined) allowed.description      = b.description || null;
            if (b.statusBadge      !== undefined) allowed.statusBadge      = b.statusBadge || null;
            if (b.highlights       !== undefined) allowed.highlights       = b.highlights || null;
            if (b.managementTeam   !== undefined) allowed.managementTeam   = b.managementTeam || null;
            if (b.boardStructure   !== undefined) allowed.boardStructure   = b.boardStructure || null;
            if (b.auditorName      !== undefined) allowed.auditorName      = b.auditorName || null;
            if (b.registeredAddress !== undefined) allowed.registeredAddress = b.registeredAddress || null;
            if (b.roc              !== undefined) allowed.roc              = b.roc      || null;
            if (b.authorizedCapital !== undefined) allowed.authorizedCapital = b.authorizedCapital || null;
            if (b.totalShares      !== undefined) allowed.totalShares      = b.totalShares ? parseFloat(b.totalShares) : null as any;
            if (b.logoUrl          !== undefined) allowed.logoUrl          = b.logoUrl  || null;
            if (b.bannerUrl        !== undefined) allowed.bannerUrl        = b.bannerUrl || null;
            if (b.news             !== undefined) allowed.news             = b.news || null;
            if (b.faqs             !== undefined) allowed.faqs             = b.faqs || null;
            if (b.articles         !== undefined) allowed.articles         = b.articles || null;

            // Numerics
            if (b.foundedYear  !== undefined) allowed.foundedYear  = b.foundedYear  ? parseInt(b.foundedYear)  : null as any;
            if (b.ltp          !== undefined) allowed.ltp          = b.ltp          ? parseFloat(b.ltp)          : null as any;
            if (b.faceValue    !== undefined) allowed.faceValue    = b.faceValue    ? parseFloat(b.faceValue)    : null as any;
            if (b.valuationInr !== undefined) allowed.valuationInr = b.valuationInr ? parseFloat(b.valuationInr) : null as any;
            if (b.paidUpCapital !== undefined) allowed.paidUpCapital = b.paidUpCapital ? parseFloat(b.paidUpCapital) : null as any;

            // Stage enum — only set if non-empty and a valid value
            if (b.stage !== undefined) {
                const validStages = ['SEED', 'GROWTH', 'PRE_IPO'];
                allowed.stage = validStages.includes(b.stage) ? b.stage : null as any;
            }

            // Status enum — only if provided (draft saves omit it)
            if (b.status !== undefined) {
                const validStatuses = ['INGESTED','DRAFT','PENDING_VERIFY','PUBLISHED','REJECTED','ARCHIVED'];
                if (validStatuses.includes(b.status)) allowed.status = b.status;
            }

            // JSONB: auditors, directors, documents
            if (b.auditors     !== undefined) allowed.auditors     = Array.isArray(b.auditors)     ? b.auditors     : null as any;
            if (b.directors    !== undefined) allowed.directors    = Array.isArray(b.directors)    ? b.directors    : null as any;
            if (b.documents    !== undefined) allowed.documents    = Array.isArray(b.documents)    ? b.documents    : null as any;
            if (b.keyIndicators !== undefined) (allowed as any).keyIndicators = b.keyIndicators || null;

            // JSONB: shareholders — accept both object { byYear, summary } and array (legacy)
            if (b.shareholders !== undefined) {
                allowed.shareholders = (b.shareholders && typeof b.shareholders === 'object') ? b.shareholders : null as any;
            }

            // JSONB: marqueeInvestors and fundingRounds
            if (b.marqueeInvestors !== undefined) (allowed as any).marqueeInvestors = Array.isArray(b.marqueeInvestors) ? b.marqueeInvestors : null;
            if (b.fundingRounds    !== undefined) (allowed as any).fundingRounds    = Array.isArray(b.fundingRounds)    ? b.fundingRounds    : null;

            // JSONB: financials — the form sends a nested object { pnl, balanceSheet, cashFlow, ratios, relatedParties }
            // Merge with existing to preserve what's already saved
            if (b.financials !== undefined) {
                const existing: any = company.financials || {};
                allowed.financials = { ...existing, ...b.financials } as any;
            }

            // JSONB: ipoDetails { timeline, brlm, gmp, details, fundingRounds }
            if (b.ipoDetails !== undefined && typeof b.ipoDetails === 'object') {
                const existing: any = company.ipoDetails || {};
                allowed.ipoDetails = { ...existing, ...b.ipoDetails };
            }

            // JSONB: scores { health, governance, cap, compliance, target }
            if (b.scores !== undefined) {
                allowed.scores = b.scores;
            }

            if (b.chartData !== undefined) {
                allowed.chartData = b.chartData;
            }

            // JSONB: marketPeers { unlisted, listedAvg, globalAvg }
            if (b.marketPeers !== undefined) {
                allowed.marketPeers = b.marketPeers;
            }

            if (b.chartData    !== undefined) allowed.chartData    = b.chartData    || null;

            // Apply and save
            companyRepo.merge(company, allowed);

            // Re-verify if published data gets edited
            if (wasPublished && !b.status) {
                company.status = CompanyStatus.PENDING_VERIFY;
            }

            await companyRepo.save(company);
            res.json({
                company,
                message: wasPublished ? 'Changes saved — moved back to verification queue' : 'Company updated',
            });
        } catch (err: any) {
            console.error('[CompanyController.update] DB error:', err?.message, err?.detail || '');
            res.status(500).json({ error: 'Failed to update company', detail: err?.message });
        }
    }

    // POST /ops/companies/:id/submit — Submit for verification
    async submitForVerification(req: AuthRequest, res: Response): Promise<void> {
        try {
            const company = await companyRepo.findOneBy({ id: req.params.id });
            if (!company) { res.status(404).json({ error: 'Company not found' }); return; }
            company.status = CompanyStatus.PENDING_VERIFY;
            await companyRepo.save(company);
            res.json({ message: 'Submitted to verification queue', status: company.status });
        } catch (err) {
            res.status(500).json({ error: 'Failed to submit for verification' });
        }
    }

    // POST /ops/companies/:id/publish — Publish (Ops/Admin action)
    async publish(req: AuthRequest, res: Response): Promise<void> {
        try {
            const company = await companyRepo.findOneBy({ id: req.params.id });
            if (!company) { res.status(404).json({ error: 'Company not found' }); return; }
            // Allow publishing from DRAFT, INGESTED, or PENDING_VERIFY
            const publishableStatuses = [CompanyStatus.DRAFT, CompanyStatus.INGESTED, CompanyStatus.PENDING_VERIFY];
            if (!publishableStatuses.includes(company.status)) {
                res.status(400).json({ error: `Company must be in DRAFT, INGESTED, or PENDING_VERIFY status to publish (current: ${company.status})` });
                return;
            }
            company.status = CompanyStatus.PUBLISHED;
            company.publishedAt = new Date();
            company.publishedBy = req.user!.id;
            await companyRepo.save(company);
            res.json({ message: 'Company published', status: company.status });
        } catch (err) {
            res.status(500).json({ error: 'Failed to publish company' });
        }
    }

    // POST /ops/companies/:id/reject — Reject
    async reject(req: AuthRequest, res: Response): Promise<void> {
        try {
            const company = await companyRepo.findOneBy({ id: req.params.id });
            if (!company) { res.status(404).json({ error: 'Not found' }); return; }
            company.status = CompanyStatus.REJECTED;
            await companyRepo.save(company);
            res.json({ message: 'Company rejected' });
        } catch (err) {
            res.status(500).json({ error: 'Failed to reject company' });
        }
    }

    // GET /ops/companies/updates — All updates for Ops/Admin
    async listAllUpdates(req: AuthRequest, res: Response): Promise<void> {
        try {
            const updates = await updateRepo.find({
                relations: ['company'],
                order: { createdAt: 'DESC' },
            });
            res.json({ updates });
        } catch (err) {
            res.status(500).json({ error: 'Failed to list updates' });
        }
    }

    // GET /companies/:id/updates — Public updates for a company
    async getUpdates(req: Request, res: Response): Promise<void> {
        try {
            const updates = await updateRepo.find({
                where: { companyId: req.params.id, isPublished: true },
                order: { publishedAt: 'DESC' },
            });
            res.json({ updates });
        } catch (err) {
            res.status(500).json({ error: 'Failed to get updates' });
        }
    }

    // POST /ops/companies/:id/updates — Create news/update
    async createUpdate(req: AuthRequest, res: Response): Promise<void> {
        try {
            const update = updateRepo.create({
                companyId: req.params.id,
                ...req.body,
                type: req.body.type as UpdateType,
                visibility: (req.body.visibility as UpdateVisibility) || UpdateVisibility.ALL,
            });
            await updateRepo.save(update);
            res.status(201).json({ update, message: 'Update saved' });
        } catch (err) {
            res.status(500).json({ error: 'Failed to create update' });
        }
    }

    // POST /ops/companies/updates/:updateId/publish — Publish update
    async publishUpdate(req: AuthRequest, res: Response): Promise<void> {
        try {
            const update = await updateRepo.findOneBy({ id: req.params.updateId });
            if (!update) { res.status(404).json({ error: 'Update not found' }); return; }
            update.isPublished = true;
            update.publishedAt = new Date();
            update.publishedBy = req.user!.id;
            await updateRepo.save(update);
            res.json({ message: 'Update published', update });
        } catch (err) {
            res.status(500).json({ error: 'Failed to publish update' });
        }
    }

    // DELETE /admin/companies/:id — Soft delete (archive)
    async archive(req: AuthRequest, res: Response): Promise<void> {
        try {
            const company = await companyRepo.findOneBy({ id: req.params.id });
            if (!company) { res.status(404).json({ error: 'Company not found' }); return; }
            company.deletedAt = new Date();
            await companyRepo.save(company);
            const audit = auditRepo.create({
                userId: req.user!.id, action: 'COMPANY_ARCHIVE',
                entityType: 'Company', entityId: req.params.id,
                oldValues: { deletedAt: null }, newValues: { deletedAt: company.deletedAt },
            });
            await auditRepo.save(audit);
            res.json({ message: 'Company archived' });
        } catch (err) {
            res.status(500).json({ error: 'Failed to archive company' });
        }
    }

    // POST /admin/companies/:id/restore — Restore from archive
    async restore(req: AuthRequest, res: Response): Promise<void> {
        try {
            const company = await companyRepo.findOne({ where: { id: req.params.id } });
            if (!company) { res.status(404).json({ error: 'Company not found' }); return; }
            company.deletedAt = null;
            await companyRepo.save(company);
            res.json({ message: 'Company restored' });
        } catch (err) {
            res.status(500).json({ error: 'Failed to restore company' });
        }
    }
}
