import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { AppDataSource } from '../utils/database';
import { User, UserRole } from '../models/User';
import { Company } from '../models/Company';
import { ProbeRawData } from '../models/ProbeRawData';
import { Subscription, SubscriptionStatus } from '../models/Subscription';
import { SubscriptionPlan } from '../models/SubscriptionPlan';
import { AuditLog } from '../models/AuditLog';
import * as bcrypt from 'bcryptjs';
import ProbeService from '../services/ProbeService';

export class AdminController {
    private userRepo     = AppDataSource.getRepository(User);
    private companyRepo  = AppDataSource.getRepository(Company);
    private probeRawRepo = AppDataSource.getRepository(ProbeRawData);
    private subRepo      = AppDataSource.getRepository(Subscription);
    private planRepo     = AppDataSource.getRepository(SubscriptionPlan);
    private auditRepo    = AppDataSource.getRepository(AuditLog);

    // ── Probe Raw Data (Admin only) ────────────────────────────────────────────
    async listProbeRawData(req: AuthRequest, res: Response) {
        try {
            const limit  = parseInt(String(req.query.limit  || '50'));
            const offset = parseInt(String(req.query.offset || '0'));
            const cin    = req.query.cin as string | undefined;
            const status = req.query.status as string | undefined;

            const qb = this.probeRawRepo
                .createQueryBuilder('r')
                .orderBy('r.fetchedAt', 'DESC')
                .take(limit)
                .skip(offset);

            if (cin)    qb.andWhere('r.cin ILIKE :cin',      { cin: `%${cin}%` });
            if (status) qb.andWhere('r.mappingStatus = :status', { status });

            const [records, total] = await qb.getManyAndCount();

            // Return lightweight rows (exclude the huge rawPayload by default)
            const rows = records.map(r => ({
                id:              r.id,
                cin:             r.cin,
                fetchedAt:       r.fetchedAt,
                apiVersion:      r.apiVersion,
                statusCode:      r.statusCode,
                mappingStatus:   r.mappingStatus,
                mappedCompanyId: r.mappedCompanyId,
                mappingError:    r.mappingError,
                createdAt:       r.createdAt,
            }));

            res.json({ records: rows, total, limit, offset });
        } catch (err: any) {
            res.status(500).json({ message: 'Error listing probe raw data', error: err.message });
        }
    }

    // ── Assets & Uploads ───────────────────────────────────────────────────────

    async uploadFile(req: AuthRequest, res: Response) {
        try {
            if (!req.file) {
                return res.status(400).json({ message: 'No file uploaded' });
            }
            const fileUrl = `/uploads/${req.file.filename}`;
            res.json({
                message: 'File uploaded successfully',
                url: fileUrl,
                filename: req.file.filename,
                originalName: req.file.originalname,
                mimetype: req.file.mimetype,
                size: req.file.size,
            });
        } catch (err: any) {
            res.status(500).json({ message: 'Error uploading file', error: err.message });
        }
    }

    // ── Dashboard ──────────────────────────────────────────────────────────────

    async getDashboardStats(req: AuthRequest, res: Response) {
        try {
            const [
                freeCount, premiumCount, trueTotal, activeSubscriptions,
                graceSubs, expiredSubs, cancelledSubs,
                draftCompanies, ingestedCompanies, pendingVerifyCompanies, publishedCompanies, archivedCompanies
            ] = await Promise.all([
                this.userRepo.countBy({ role: UserRole.FREE }),
                this.userRepo.countBy({ role: UserRole.PREMIUM }),
                this.companyRepo.count(), // Cross-status total
                this.subRepo.countBy({ status: SubscriptionStatus.ACTIVE }),
                this.subRepo.countBy({ status: SubscriptionStatus.GRACE_PERIOD }),
                this.subRepo.countBy({ status: SubscriptionStatus.EXPIRED }),
                this.subRepo.countBy({ status: SubscriptionStatus.CANCELLED }),
                this.companyRepo.countBy({ status: 'DRAFT' as any }),
                this.companyRepo.countBy({ status: 'INGESTED' as any }),
                this.companyRepo.countBy({ status: 'PENDING_VERIFY' as any }),
                this.companyRepo.countBy({ status: 'PUBLISHED' as any }),
                this.companyRepo.countBy({ status: 'ARCHIVED' as any }),
            ]);

            res.json({
                totalInvestors: freeCount + premiumCount,
                investorBreakdown: { free: freeCount, premium: premiumCount },
                totalCompanies: trueTotal, // This is now correct
                activeSubscriptions,
                subscriptionBreakdown: {
                    active: activeSubscriptions,
                    gracePeriod: graceSubs,
                    expired: expiredSubs,
                    cancelled: cancelledSubs,
                },
                companyPipeline: {
                    draft: draftCompanies,
                    ingested: ingestedCompanies,
                    pendingVerify: pendingVerifyCompanies,
                    published: publishedCompanies,
                    archived: archivedCompanies
                },
            });
        } catch (err: any) {
            res.status(500).json({ message: 'Error fetching stats', error: err.message });
        }
    }

    // ── Internal User Management (OPS / ADMIN) ─────────────────────────────────

    async listInternalUsers(req: AuthRequest, res: Response) {
        try {
            const users = await this.userRepo.find({
                where: [{ role: UserRole.ADMIN }, { role: UserRole.OPS }],
                select: ['id', 'email', 'role', 'createdAt'],
                order: { createdAt: 'DESC' },
            });
            res.json({ users });
        } catch (err: any) {
            res.status(500).json({ message: 'Error listing users', error: err.message });
        }
    }

    async inviteUser(req: AuthRequest, res: Response) {
        try {
            const { email, role } = req.body;
            if (![UserRole.ADMIN, UserRole.OPS].includes(role)) {
                res.status(400).json({ message: 'Invalid role. Must be ADMIN or OPS.' });
                return;
            }
            const existing = await this.userRepo.findOneBy({ email });
            if (existing) {
                res.status(409).json({ message: 'User already exists.' });
                return;
            }
            const tempPassword = Math.random().toString(36).slice(-10);
            const hashed = await bcrypt.hash(tempPassword, 12);
            const user = this.userRepo.create({ email, password: hashed, role });
            await this.userRepo.save(user);
            await this.auditRepo.save(this.auditRepo.create({
                userId: req.user!.id, action: 'USER_INVITE',
                entityType: 'User', entityId: user.id,
                newValues: { email, role },
            }));
            // In production, send tempPassword via email — returned for dev visibility
            res.status(201).json({ message: 'User invited', userId: user.id, tempPassword });
        } catch (err: any) {
            res.status(500).json({ message: 'Error inviting user', error: err.message });
        }
    }

    async updateInternalUserRole(req: AuthRequest, res: Response) {
        try {
            const { targetUserId, newRole } = req.body;
            if (![UserRole.ADMIN, UserRole.OPS].includes(newRole)) {
                res.status(400).json({ message: 'Invalid role for internal user' });
                return;
            }
            const user = await this.userRepo.findOneBy({ id: targetUserId });
            if (!user) { res.status(404).json({ message: 'User not found' }); return; }
            const oldValues = { role: user.role };
            user.role = newRole;
            await this.userRepo.save(user);
            await this.auditRepo.save(this.auditRepo.create({
                userId: req.user!.id, action: 'USER_ROLE_UPDATE',
                entityType: 'User', entityId: targetUserId,
                oldValues, newValues: { role: newRole },
            }));
            res.json({ message: 'User role updated' });
        } catch (err: any) {
            res.status(500).json({ message: 'Error updating user role', error: err.message });
        }
    }

    async updateUserStatus(req: AuthRequest, res: Response) {
        try {
            const { id } = req.params;
            const { isActive } = req.body;
            const user = await this.userRepo.findOneBy({ id });
            if (!user) { res.status(404).json({ message: 'User not found' }); return; }
            (user as any).isActive = isActive;
            await this.userRepo.save(user);
            await this.auditRepo.save(this.auditRepo.create({
                userId: req.user!.id, action: 'USER_STATUS_UPDATE',
                entityType: 'User', entityId: id,
                oldValues: { isActive: !isActive }, newValues: { isActive },
            }));
            res.json({ message: `User ${isActive ? 'activated' : 'suspended'}` });
        } catch (err: any) {
            res.status(500).json({ message: 'Error updating status', error: err.message });
        }
    }

    async resetPassword(req: AuthRequest, res: Response) {
        try {
            const { id } = req.params;
            const user = await this.userRepo.findOneBy({ id });
            if (!user) { res.status(404).json({ message: 'User not found' }); return; }
            const tempPassword = Math.random().toString(36).slice(-10);
            const hashed = await bcrypt.hash(tempPassword, 12);
            user.password = hashed;
            await this.userRepo.save(user);
            await this.auditRepo.save(this.auditRepo.create({
                userId: req.user!.id, action: 'PASSWORD_RESET',
                entityType: 'User', entityId: id,
                newValues: { resetBy: req.user!.email },
            }));
            res.json({ message: 'Password reset', tempPassword });
        } catch (err: any) {
            res.status(500).json({ message: 'Error resetting password', error: err.message });
        }
    }

    // ── Investor Management ────────────────────────────────────────────────────

    async listAllInvestors(req: AuthRequest, res: Response) {
        try {
            const { search } = req.query;
            let query = this.userRepo.createQueryBuilder('user')
                .leftJoinAndMapOne(
                    'user.activeSubscription',
                    Subscription, 'sub',
                    'sub.user_id = user.id AND sub.status = :subStatus',
                    { subStatus: SubscriptionStatus.ACTIVE }
                )
                .leftJoinAndMapOne(
                    'sub.plan',
                    SubscriptionPlan, 'plan',
                    'plan.id = sub.plan_id'
                )
                .where('user.role IN (:...roles)', { roles: [UserRole.FREE, UserRole.PREMIUM] })
                .orderBy('user.createdAt', 'DESC');
            if (search) {
                query = query.andWhere('user.email ILIKE :search', { search: `%${search}%` });
            }
            const rawUsers = await query.getRawAndEntities();

            // Map raw results to include subscription info
            const users = rawUsers.entities.map((u, i) => {
                const raw = rawUsers.raw[i];
                return {
                    id: u.id,
                    email: u.email,
                    role: u.role,
                    isMfaEnabled: u.isMfaEnabled,
                    createdAt: u.createdAt,
                    updatedAt: u.updatedAt,
                    subscription: raw.sub_id ? {
                        id: raw.sub_id,
                        status: raw.sub_status,
                        startedAt: raw.sub_startedAt,
                        expiresAt: raw.sub_expiresAt,
                        planName: raw.plan_name || null,
                        planPrice: raw.plan_priceAmount || null,
                    } : null,
                };
            });
            res.json({ users });
        } catch (err: any) {
            res.status(500).json({ message: 'Error listing investors', error: err.message });
        }
    }

    async manualOverrideSubscription(req: AuthRequest, res: Response) {
        try {
            const { id } = req.params;
            const { planId } = req.body;
            const [user, plan] = await Promise.all([
                this.userRepo.findOneBy({ id }),
                this.planRepo.findOneBy({ id: planId }),
            ]);
            if (!user) { res.status(404).json({ message: 'Investor not found' }); return; }
            if (!plan) { res.status(404).json({ message: 'Plan not found' }); return; }

            // Cancel existing active subscriptions
            await this.subRepo.update(
                { userId: id, status: SubscriptionStatus.ACTIVE },
                { status: SubscriptionStatus.CANCELLED, cancelledAt: new Date() },
            );

            // Create manually granted subscription
            const expiresAt = new Date(Date.now() + plan.durationDays * 86_400_000);
            const sub = this.subRepo.create({
                userId: id, planId,
                status: SubscriptionStatus.ACTIVE,
                startedAt: new Date(),
                expiresAt,
                grantedBy: req.user!.id,
            });
            await this.subRepo.save(sub);

            const oldRole = user.role;
            user.role = plan.name.toLowerCase().includes('premium') ? UserRole.PREMIUM : UserRole.FREE;
            await this.userRepo.save(user);

            await this.auditRepo.save(this.auditRepo.create({
                userId: req.user!.id, action: 'SUBSCRIPTION_OVERRIDE',
                entityType: 'User', entityId: id,
                oldValues: { role: oldRole }, newValues: { role: user.role, planId },
            }));
            res.json({ message: 'Subscription override applied', newRole: user.role });
        } catch (err: any) {
            res.status(500).json({ message: 'Error overriding subscription', error: err.message });
        }
    }

    // ── Plan Management ────────────────────────────────────────────────────────

    async listPlans(req: AuthRequest, res: Response) {
        try {
            const plans = await this.planRepo.find({ order: { priceAmount: 'ASC' } });
            res.json({ plans });
        } catch (err: any) {
            res.status(500).json({ message: 'Error listing plans', error: err.message });
        }
    }

    async updatePlan(req: AuthRequest, res: Response) {
        try {
            const plan = await this.planRepo.findOneBy({ id: req.params.id });
            if (!plan) { res.status(404).json({ message: 'Plan not found' }); return; }
            const oldValues = { priceAmount: plan.priceAmount, features: plan.features, durationDays: plan.durationDays };
            const { priceAmount, features, durationDays } = req.body;
            if (priceAmount !== undefined) plan.priceAmount = priceAmount;
            if (features !== undefined) plan.features = features;
            if (durationDays !== undefined) plan.durationDays = durationDays;
            await this.planRepo.save(plan);
            await this.auditRepo.save(this.auditRepo.create({
                userId: req.user!.id, action: 'PLAN_EDIT',
                entityType: 'SubscriptionPlan', entityId: req.params.id,
                oldValues, newValues: { priceAmount, features, durationDays },
            }));
            res.json({ plan, message: 'Plan updated' });
        } catch (err: any) {
            res.status(500).json({ message: 'Error updating plan', error: err.message });
        }
    }

    async togglePlanStatus(req: AuthRequest, res: Response) {
        try {
            const plan = await this.planRepo.findOneBy({ id: req.params.id });
            if (!plan) { res.status(404).json({ message: 'Plan not found' }); return; }
            plan.isActive = !plan.isActive;
            await this.planRepo.save(plan);
            res.json({ plan, message: `Plan ${plan.isActive ? 'activated' : 'deactivated'}` });
        } catch (err: any) {
            res.status(500).json({ message: 'Error toggling plan status', error: err.message });
        }
    }

    // ── Investor Suspend ────────────────────────────────────────────────────────

    async suspendInvestor(req: AuthRequest, res: Response) {
        try {
            const { id } = req.params;
            const user = await this.userRepo.findOneBy({ id });
            if (!user) { res.status(404).json({ message: 'Investor not found' }); return; }

            // Cancel any active subscription
            await this.subRepo.update(
                { userId: id, status: SubscriptionStatus.ACTIVE },
                { status: SubscriptionStatus.CANCELLED, cancelledAt: new Date() },
            );

            const oldRole = user.role;
            user.role = UserRole.FREE;
            await this.userRepo.save(user);

            await this.auditRepo.save(this.auditRepo.create({
                userId: req.user!.id, action: 'INVESTOR_SUSPEND',
                entityType: 'User', entityId: id,
                oldValues: { role: oldRole }, newValues: { role: UserRole.FREE, suspended: true },
            }));
            res.json({ message: 'Investor suspended and subscription cancelled' });
        } catch (err: any) {
            res.status(500).json({ message: 'Error suspending investor', error: err.message });
        }
    }

    // ── Audit Logs ──────────────────────────────────────────────────────────────

    async listAuditLogs(req: AuthRequest, res: Response) {
        try {
            const { action, limit = '50', offset = '0' } = req.query;
            const qb = this.auditRepo.createQueryBuilder('log')
                .leftJoinAndSelect('log.user', 'actor')
                .orderBy('log.createdAt', 'DESC')
                .take(Number(limit))
                .skip(Number(offset));
            if (action) {
                qb.andWhere('log.action = :action', { action });
            }
            const [logs, total] = await qb.getManyAndCount();
            const entries = logs.map(l => ({
                id: l.id,
                actor: l.user?.email || l.userId,
                actorRole: l.user?.role || 'UNKNOWN',
                action: l.action,
                entityType: l.entityType,
                entityId: l.entityId,
                oldValues: l.oldValues,
                newValues: l.newValues,
                ipAddress: l.ipAddress,
                createdAt: l.createdAt,
            }));
            res.json({ entries, total });
        } catch (err: any) {
            res.status(500).json({ message: 'Error listing audit logs', error: err.message });
        }
    }

    // ── Companies Admin (all statuses including archived) ────────────────────────

    async getCompaniesAdmin(req: AuthRequest, res: Response) {
        try {
            const { search, status } = req.query;
            const qb = this.companyRepo.createQueryBuilder('c')
                .orderBy('c.createdAt', 'DESC');
            if (status && status !== 'ALL') {
                qb.andWhere('c.status = :status', { status });
            }
            if (search) {
                qb.andWhere('(c.name ILIKE :s OR c.cin ILIKE :s)', { s: `%${search}%` });
            }
            const companies = await qb.getMany();
            res.json({ companies });
        } catch (err: any) {
            res.status(500).json({ message: 'Error listing companies', error: err.message });
        }
    }

    // ── Fetch from Probe API (Single CIN) ──────────────────────────────────────
    async fetchFromProbe(req: AuthRequest, res: Response) {
        try {
            const { cin } = req.params;
            if (!cin) {
                return res.status(400).json({ message: 'CIN is required' });
            }

            const probeData = await ProbeService.fetchCompanyData(cin);

            // Log audit
            await this.auditRepo.save(this.auditRepo.create({
                userId: req.user!.id, action: 'COMPANY_PROBE_FETCH',
                entityType: 'Company', entityId: cin
            }));

            res.json({ message: 'Data fetched successfully', data: probeData });
        } catch (err: any) {
            console.error('Probe Fetch Error:', err);
            res.status(500).json({ message: 'Error fetching from Probe API', error: err.message });
        }
    }

    // ── Bulk Fetch from Probe API ──────────────────────────────────────────────
    async bulkProbeFetch(req: AuthRequest, res: Response) {
        try {
            const { cins } = req.body;
            if (!Array.isArray(cins) || cins.length === 0) {
                return res.status(400).json({ message: 'Request body must contain a non-empty "cins" array' });
            }

            // We must lazily require the queue instead of global import to avoid redis init issues when testing
            const { probeQueue } = require('../services/ProbeQueue');

            const errors = [];
            const queued = [];

            for (let cin of cins) {
                if (typeof cin !== 'string' || !cin.trim()) {
                    errors.push(`Invalid CIN: ${cin}`);
                    continue;
                }
                cin = cin.trim();
                await probeQueue.add('probe-fetch', { cin });
                queued.push(cin);
            }

            await this.auditRepo.save(this.auditRepo.create({
                userId: req.user!.id, action: 'COMPANY_BULK_PROBE_FETCH',
                entityType: 'Company', entityId: 'bulk',
                newValues: { totalRequested: cins.length, queuedCount: queued.length, errorsCount: errors.length }
            }));

            res.status(202).json({
                message: `Bulk fetch started: ${queued.length} CINs queued for processing. Wait a few moments then refresh the list.`,
                queued,
                errors
            });
        } catch (err: any) {
            console.error('Bulk Probe Fetch Error:', err);
            res.status(500).json({ message: 'Error starting bulk probe fetch', error: err.message });
        }
    }

    // ── Export all companies as JSON (for client to convert to CSV) ──────────────

    async exportCompanies(req: AuthRequest, res: Response) {
        try {
            const companies = await this.companyRepo.find({ order: { createdAt: 'DESC' } });
            res.json({ companies });
        } catch (err: any) {
            res.status(500).json({ message: 'Error exporting companies', error: err.message });
        }
    }

    // ── Bulk import companies ───────────────────────────────────────────────────

    async bulkImportCompanies(req: AuthRequest, res: Response) {
        try {
            const { companies } = req.body;
            if (!Array.isArray(companies) || companies.length === 0) {
                return res.status(400).json({ message: 'Request body must contain a non-empty "companies" array' });
            }

            let created = 0;
            const skipped: string[] = [];
            const errors: string[] = [];

            for (const row of companies) {
                try {
                    if (!row.cin || !row.name) {
                        errors.push(`Row missing CIN or Name: ${JSON.stringify(row).substring(0, 100)}`);
                        continue;
                    }

                    // Check duplicate CIN
                    const existing = await this.companyRepo.findOneBy({ cin: row.cin });
                    if (existing) {
                        skipped.push(row.cin);
                        continue;
                    }

                    // Smart mapping for flattened columns matching sample_ingestion.csv
                    const mapped: any = { ...row };

                    mapped.ipoDetails = {
                        timeline: row.ipoTimeline,
                        brlm: row.ipoBrlm,
                        gmp: row.ipoGmp,
                        details: row.ipoDescription
                    };

                    mapped.scores = {
                        health: row.scoreHealth,
                        governance: row.scoreGovernance,
                        cap: row.scoreCap,
                        compliance: row.scoreCompliance,
                        target: row.scoreTarget
                    };

                    mapped.marketPeers = {
                        unlisted: row.unlistedPeers,
                        listedAvg: row.listedIndustryAvg,
                        globalAvg: row.globalIndustryAvg
                    };

                    // Parse arrays
                    if (typeof row.financials === 'string') {
                        try { mapped.financials = JSON.parse(row.financials); } catch { mapped.financials = null; }
                    }
                    if (typeof row.shareholders === 'string') {
                        try { mapped.shareholders = JSON.parse(row.shareholders); } catch { mapped.shareholders = null; }
                    }
                    if (typeof row.directors === 'string') {
                        try { mapped.directors = JSON.parse(row.directors); } catch { mapped.directors = null; }
                    }
                    if (typeof row.documents === 'string') {
                        try { mapped.documents = JSON.parse(row.documents); } catch { mapped.documents = null; }
                    }

                    // Convert numeric fields
                    if (row.ltp) mapped.ltp = parseFloat(row.ltp);
                    if (row.faceValue) mapped.faceValue = parseFloat(row.faceValue);
                    if (row.valuationInr) mapped.valuationInr = parseFloat(row.valuationInr);
                    if (row.paidUpCapital) mapped.paidUpCapital = parseFloat(row.paidUpCapital);
                    if (row.foundedYear) mapped.foundedYear = parseInt(row.foundedYear);

                    const company = this.companyRepo.create(mapped);
                    await this.companyRepo.save(company);
                    created++;
                } catch (rowErr: any) {
                    errors.push(`CIN ${row.cin}: ${rowErr.message}`);
                }
            }

            // Audit log
            await this.auditRepo.save(this.auditRepo.create({
                userId: req.user!.id, action: 'COMPANY_BULK_IMPORT',
                entityType: 'Company', entityId: 'bulk',
                newValues: { totalRows: companies.length, created, skipped: skipped.length, errors: errors.length },
            }));

            res.status(201).json({
                message: `Import complete: ${created} created, ${skipped.length} skipped (duplicate CIN), ${errors.length} errors`,
                created,
                skipped,
                errors,
            });
        } catch (err: any) {
            res.status(500).json({ message: 'Error importing companies', error: err.message });
        }
    }

    // ── Bulk delete companies ───────────────────────────────────────────────────

    async bulkDeleteCompanies(req: AuthRequest, res: Response) {
        try {
            const { companyIds } = req.body;

            if (!Array.isArray(companyIds) || companyIds.length === 0) {
                return res.status(400).json({ message: 'Must provide an array of companyIds to delete.' });
            }

            await this.companyRepo.delete(companyIds);

            await this.auditRepo.save(this.auditRepo.create({
                userId: req.user!.id, action: 'COMPANY_BULK_DELETE',
                entityType: 'Company', entityId: 'bulk',
                newValues: { message: `Deleted ${companyIds.length} companies.`, deletedIds: companyIds },
            }));

            res.status(200).json({ message: `Successfully deleted ${companyIds.length} companies.` });
        } catch (err: any) {
            res.status(500).json({ message: 'Error deleting companies', error: err.message });
        }
    }
}
