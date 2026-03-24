import { Router } from 'express';
import { CompanyController } from '../controllers/CompanyController';
import { authenticate, optionalAuthenticate, authorize } from '../middleware/auth';
import { UserRole } from '../models/User';

const router = Router();
const ctrl = new CompanyController();

// --- Public (Investor) routes ---
router.get('/', optionalAuthenticate, ctrl.listPublished.bind(ctrl));
router.get('/:id', optionalAuthenticate, ctrl.getById.bind(ctrl));
router.get('/:id/updates', optionalAuthenticate, ctrl.getUpdates.bind(ctrl));

// --- Ops / Admin routes ---
const opsAndAdmin = [authenticate, authorize([UserRole.OPS, UserRole.ADMIN])];

router.get('/ops/all', ...opsAndAdmin, ctrl.listAll.bind(ctrl));
router.post('/ops/new', ...opsAndAdmin, ctrl.create.bind(ctrl));
router.patch('/ops/:id', ...opsAndAdmin, ctrl.update.bind(ctrl));
router.post('/ops/:id/submit', ...opsAndAdmin, ctrl.submitForVerification.bind(ctrl));
router.post('/ops/:id/publish', ...opsAndAdmin, ctrl.publish.bind(ctrl));
router.post('/ops/:id/reject', ...opsAndAdmin, ctrl.reject.bind(ctrl));

// News & Updates — Ops/Admin management
router.get('/ops/updates', ...opsAndAdmin, ctrl.listAllUpdates.bind(ctrl));
router.post('/ops/:id/updates', ...opsAndAdmin, ctrl.createUpdate.bind(ctrl));
router.post('/ops/updates/:updateId/publish', ...opsAndAdmin, ctrl.publishUpdate.bind(ctrl));

export default router;
