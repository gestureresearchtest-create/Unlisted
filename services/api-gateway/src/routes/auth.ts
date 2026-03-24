import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';

const router = Router();
const authController = new AuthController();

// Standard auth
router.post('/register', authController.register.bind(authController));
router.post('/login', authController.login.bind(authController));
router.post('/verify-mfa', authController.verifyMfa.bind(authController));
router.post('/dev-login', authController.devLogin.bind(authController));

// OTP-based verification
router.post('/check-user', authController.checkUser.bind(authController));
router.post('/send-otp', authController.sendOtp.bind(authController));
router.post('/verify-otp', authController.verifyOtp.bind(authController));
router.post('/complete-profile', authController.completeProfile.bind(authController));

// Google OAuth
router.get('/google', authController.googleLogin.bind(authController));
router.get('/google/callback', authController.googleCallback.bind(authController));

export default router;
