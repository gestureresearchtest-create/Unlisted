import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { AdminController } from '../controllers/AdminController';
import { CompanyController } from '../controllers/CompanyController';
import { UserRole } from '../models/User';

import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const router = Router();
const adminController = new AdminController();
const companyController = new CompanyController();

// Multer config for local storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `${uuidv4()}${ext}`);
    }
});
const upload = multer({ storage });

// All admin routes require at least ADMIN or OPS role
router.use(authenticate, authorize([UserRole.ADMIN, UserRole.OPS]));

// ── Assets & Uploads ─────────────────────────────────────────
router.post('/upload', upload.single('file'), (req, res) => adminController.uploadFile(req as any, res));

// ── Dashboard ──────────────────────────────────────────────
router.get('/dashboard', (req, res) => adminController.getDashboardStats(req as any, res));

// ── Internal User Management (ADMIN only) ───────────────────
router.get('/users', (req, res) => adminController.listInternalUsers(req as any, res));
router.post('/users/invite', authorize([UserRole.ADMIN]), (req, res) => adminController.inviteUser(req as any, res));
router.patch('/users/:id/role', authorize([UserRole.ADMIN]), (req, res) => adminController.updateInternalUserRole(req as any, res));
router.patch('/users/:id/status', authorize([UserRole.ADMIN]), (req, res) => adminController.updateUserStatus(req as any, res));
router.patch('/users/:id/reset-password', authorize([UserRole.ADMIN]), (req, res) => adminController.resetPassword(req as any, res));

// ── Investor Management ────────────────────────────────────
router.get('/investors', (req, res) => adminController.listAllInvestors(req as any, res));
router.patch('/investors/:id/subscription', authorize([UserRole.ADMIN]), (req, res) => adminController.manualOverrideSubscription(req as any, res));
router.patch('/investors/:id/suspend', authorize([UserRole.ADMIN]), (req, res) => adminController.suspendInvestor(req as any, res));

// ── Company Management (full CRUD — both ADMIN and OPS) ────
router.get('/companies', (req, res) => adminController.getCompaniesAdmin(req as any, res));
router.get('/companies/probe/:cin', (req, res) => adminController.fetchFromProbe(req as any, res));
router.post('/companies/probe/bulk', (req, res) => adminController.bulkProbeFetch(req as any, res));
router.get('/probe-raw', (req, res) => adminController.listProbeRawData(req as any, res));
router.get('/companies/export', (req, res) => adminController.exportCompanies(req as any, res));
router.post('/companies', (req, res) => companyController.create(req as any, res));
router.post('/companies/bulk-import', (req, res) => adminController.bulkImportCompanies(req as any, res));
router.delete('/companies/bulk-delete', (req, res) => adminController.bulkDeleteCompanies(req as any, res));
router.patch('/companies/:id', (req, res) => companyController.update(req as any, res));
router.post('/companies/:id/publish', (req, res) => companyController.publish(req as any, res));
router.post('/companies/:id/reject', (req, res) => companyController.reject(req as any, res));
router.delete('/companies/:id', (req, res) => companyController.archive(req as any, res));
router.post('/companies/:id/restore', (req, res) => companyController.restore(req as any, res));

// ── Plan Management (ADMIN only) ───────────────────────────
router.get('/plans', (req, res) => adminController.listPlans(req as any, res));
router.patch('/plans/:id', authorize([UserRole.ADMIN]), (req, res) => adminController.updatePlan(req as any, res));
router.patch('/plans/:id/status', authorize([UserRole.ADMIN]), (req, res) => adminController.togglePlanStatus(req as any, res));

// ── Audit Log ──────────────────────────────────────────────
router.get('/audit-logs', (req, res) => adminController.listAuditLogs(req as any, res));

export default router;
