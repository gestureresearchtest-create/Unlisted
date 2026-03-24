import { Router } from 'express';
import { SubscriptionController } from '../controllers/SubscriptionController';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '../models/User';

const router = Router();
const ctrl = new SubscriptionController();

// Public route — anyone can view plans
router.get('/plans', ctrl.listPlans.bind(ctrl));

// Authenticated investor self-service
router.get('/me', authenticate, ctrl.getMySubscription.bind(ctrl));
router.post('/', authenticate, ctrl.subscribe.bind(ctrl));

// Admin routes
const adminOnly = [authenticate, authorize([UserRole.ADMIN])];
router.get('/admin/all', ...adminOnly, ctrl.listAll.bind(ctrl));
router.post('/admin/grant', ...adminOnly, ctrl.adminGrant.bind(ctrl));
router.get('/admin/plans', ...adminOnly, ctrl.listAllPlans.bind(ctrl));
router.post('/admin/plans', ...adminOnly, ctrl.upsertPlan.bind(ctrl));

export default router;
