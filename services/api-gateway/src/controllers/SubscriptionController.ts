import { Response } from 'express';
import { AppDataSource } from '../utils/database';
import { User, UserRole } from '../models/User';
import { Subscription, SubscriptionStatus } from '../models/Subscription';
import { SubscriptionPlan } from '../models/SubscriptionPlan';
import { AuthRequest } from '../middleware/auth';

const subRepo = AppDataSource.getRepository(Subscription);
const planRepo = AppDataSource.getRepository(SubscriptionPlan);

export class SubscriptionController {

    // GET /subscriptions/plans — Public plan listing
    async listPlans(_: any, res: any): Promise<void> {
        try {
            const plans = await planRepo.find({ where: { isActive: true } });
            res.json({ plans });
        } catch {
            res.status(500).json({ error: 'Failed to list plans' });
        }
    }

    // GET /subscriptions/me — Current users active subscription
    async getMySubscription(req: AuthRequest, res: Response): Promise<void> {
        try {
            const sub = await subRepo.findOne({
                where: { userId: req.user!.id, status: SubscriptionStatus.ACTIVE },
                relations: ['plan'],
                order: { createdAt: 'DESC' },
            });
            res.json({ subscription: sub || null });
        } catch {
            res.status(500).json({ error: 'Failed to get subscription' });
        }
    }

    // POST /subscriptions — Subscribe to a plan
    async subscribe(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { planId, paymentMethod = 'mock_card' } = req.body;
            const plan = await planRepo.findOneBy({ id: planId });
            if (!plan) { res.status(404).json({ error: 'Plan not found' }); return; }

            // --- Mock Payment Processing Step ---
            // In production, this would call Stripe/Razorpay
            console.log(`Processing ${paymentMethod} payment for plan ${plan.name} (INR ${plan.priceAmount})`);
            const paymentSuccessful = true; // Simulating success

            if (!paymentSuccessful) {
                res.status(402).json({ error: 'Payment failed. Please check your card.' });
                return;
            }

            // --- Database Updates ---
            const userRepo = AppDataSource.getRepository(User);

            // 1. Cancel existing active subs
            await subRepo.update(
                { userId: req.user!.id, status: SubscriptionStatus.ACTIVE },
                { status: SubscriptionStatus.CANCELLED, cancelledAt: new Date() }
            );

            // 2. Calculate dates
            const startedAt = new Date();
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + plan.durationDays);

            // 3. Create new subscription
            const sub = subRepo.create({
                userId: req.user!.id,
                planId,
                status: SubscriptionStatus.ACTIVE,
                startedAt,
                expiresAt,
            });
            await subRepo.save(sub);

            // 4. Update user role to match plan
            if (plan.name.toLowerCase().includes('premium')) {
                await userRepo.update(req.user!.id, { role: UserRole.PREMIUM });
            } else {
                await userRepo.update(req.user!.id, { role: UserRole.FREE });
            }

            // 5. Issue a fresh JWT so the client gets the updated role immediately
            const { AuthService } = await import('../services/AuthService');
            const authService = new AuthService();
            const freshUser = await userRepo.findOneBy({ id: req.user!.id });
            const freshToken = freshUser ? await authService.generateToken(freshUser) : null;

            res.status(201).json({
                subscription: sub,
                token: freshToken,           // ← client must update localStorage with this
                role: freshUser?.role,
                message: `Successfully subscribed to ${plan.name}. Your access is now updated.`
            });
        } catch (err: any) {
            console.error('Subscription error:', err);
            res.status(500).json({ error: 'Failed to subscribe', details: err.message });
        }
    }

    // GET /admin/subscriptions — All subscriptions (Admin)
    async listAll(req: AuthRequest, res: Response): Promise<void> {
        try {
            const subs = await subRepo.find({
                relations: ['user', 'plan'],
                order: { createdAt: 'DESC' },
            });
            res.json({ subscriptions: subs });
        } catch {
            res.status(500).json({ error: 'Failed to list subscriptions' });
        }
    }

    // POST /admin/subscriptions/grant — Admin grants plan to user
    async adminGrant(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { userId, planId, durationDays } = req.body;
            const plan = await planRepo.findOneBy({ id: planId });
            if (!plan) { res.status(404).json({ error: 'Plan not found' }); return; }

            // Cancel existing
            await subRepo.update(
                { userId, status: SubscriptionStatus.ACTIVE },
                { status: SubscriptionStatus.CANCELLED, cancelledAt: new Date() }
            );

            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + (durationDays || plan.durationDays));

            const sub = subRepo.create({
                userId,
                planId,
                status: SubscriptionStatus.ACTIVE,
                startedAt: new Date(),
                expiresAt,
                grantedBy: req.user!.id,
            });
            await subRepo.save(sub);
            res.status(201).json({ subscription: sub, message: 'Plan granted by admin' });
        } catch {
            res.status(500).json({ error: 'Failed to grant plan' });
        }
    }

    // GET /admin/plans — All plans including inactive (Admin)
    async listAllPlans(_: any, res: Response): Promise<void> {
        try {
            const plans = await planRepo.find({ order: { priceAmount: 'ASC' } });
            res.json({ plans });
        } catch {
            res.status(500).json({ error: 'Failed to list plans' });
        }
    }

    // POST /admin/plans — Create or update plan
    async upsertPlan(req: AuthRequest, res: Response): Promise<void> {
        try {
            const { id, ...data } = req.body;
            let plan: SubscriptionPlan;

            if (id) {
                const existing = await planRepo.findOneBy({ id });
                if (existing) {
                    plan = planRepo.merge(existing, data);
                } else {
                    res.status(404).json({ error: 'Plan not found' });
                    return;
                }
            } else {
                plan = planRepo.create(data as Partial<SubscriptionPlan>);
            }

            await planRepo.save(plan);
            res.json({ plan, message: id ? 'Plan updated' : 'Plan created' });
        } catch (err: any) {
            res.status(500).json({ error: 'Failed to save plan', detail: err.message });
        }
    }
}
