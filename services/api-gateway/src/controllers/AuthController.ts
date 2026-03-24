import { Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import { AppDataSource } from '../utils/database';
import { User, UserRole } from '../models/User';
import { OAuth2Client } from 'google-auth-library';

const authService = new AuthService();
const userRepository = AppDataSource.getRepository(User);

// Lazy-load Google Client to ensure env vars are fully loaded
function getGoogleClient() {
    const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
    const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';
    const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/auth/google/callback';
    return new OAuth2Client(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI);
}

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3001';
// Sub-path under which the Next.js frontend is served (matches next.config.ts basePath)
const FRONTEND_BASE_PATH = process.env.FRONTEND_BASE_PATH || '/unlisted';

export class AuthController {

    // ─────────────────────────────────────────────────────────────────────────────
    // STANDARD EMAIL/PASSWORD FLOWS
    // ─────────────────────────────────────────────────────────────────────────────

    async register(req: Request, res: Response): Promise<void> {
        try {
            const { email, password } = req.body;
            const existingUser = await userRepository.findOneBy({ email });
            if (existingUser) {
                res.status(400).json({ message: 'User already exists' });
                return;
            }
            const hashedPassword = await authService.hashPassword(password);
            const user = userRepository.create({
                email,
                password: hashedPassword,
                role: UserRole.FREE,
            });
            await userRepository.save(user);
            res.status(201).json({ message: 'User registered' });
        } catch (err) {
            res.status(500).json({ message: 'Error registering user', error: err });
        }
    }

    async login(req: Request, res: Response): Promise<void> {
        try {
            const { email, password } = req.body;
            const user = await userRepository.createQueryBuilder('user')
                .where('user.email = :email', { email })
                .addSelect('user.password')
                .getOne();

            if (!user || !(await authService.comparePassword(password, user.password))) {
                res.status(401).json({ message: 'Invalid credentials' });
                return;
            }

            if (user.isMfaEnabled) {
                res.json({ mfaRequired: true, userId: user.id });
                return;
            }

            const token = await authService.generateToken(user);
            res.json({ token, role: user.role, name: user.name, email: user.email });
        } catch (err) {
            res.status(500).json({ message: 'Error logging in', error: err });
        }
    }

    async verifyMfa(req: Request, res: Response): Promise<void> {
        try {
            const { userId, token } = req.body;
            const user = await userRepository.createQueryBuilder('user')
                .where('user.id = :userId', { userId })
                .addSelect('user.mfaSecret')
                .getOne();

            if (!user || !user.mfaSecret) {
                res.status(400).json({ message: 'MFA not enabled for user' });
                return;
            }

            const isValid = authService.verifyMfaToken(token, user.mfaSecret);
            if (!isValid) {
                res.status(401).json({ message: 'Invalid MFA token' });
                return;
            }

            const authToken = await authService.generateToken(user);
            res.json({ token: authToken, role: user.role });
        } catch (err) {
            res.status(500).json({ message: 'Error verifying MFA', error: err });
        }
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // OTP FLOWS (for email and phone verification / new user signup)
    // ─────────────────────────────────────────────────────────────────────────────

    /** POST /auth/check-user – returns { exists: boolean } */
    async checkUser(req: Request, res: Response): Promise<void> {
        try {
            const { identifier } = req.body; // email or phone
            const user = await userRepository.findOne({
                where: [{ email: identifier }, { phone: identifier }]
            });
            res.json({ exists: !!user });
        } catch (err) {
            res.status(500).json({ message: 'Error checking user', error: err });
        }
    }

    /** POST /auth/send-otp – sends a 6-digit OTP to the identifier (email or phone) */
    async sendOtp(req: Request, res: Response): Promise<void> {
        try {
            const { identifier } = req.body;
            if (!identifier) {
                res.status(400).json({ message: 'Identifier required' });
                return;
            }

            const { code, expiresAt } = authService.generateOtp();

            // Find or create a stub user to store the OTP against
            let user = await userRepository.findOne({
                where: [{ email: identifier }, { phone: identifier }]
            });

            if (!user) {
                const isEmail = identifier.includes('@');
                user = userRepository.create({
                    email: isEmail ? identifier : `phone_${identifier}@unlisted.placeholder`,
                    phone: isEmail ? undefined : identifier,
                    password: 'pending-otp-verification',
                    role: UserRole.FREE,
                });
            }

            user.otpCode = code;
            user.otpExpiresAt = expiresAt;
            await userRepository.save(user);

            const isEmail = identifier.includes('@');
            if (isEmail) {
                await authService.sendOtpEmail(identifier, code);
            } else {
                await authService.sendOtpSms(identifier, code);
            }

            res.json({ message: `OTP sent to ${identifier}` });
        } catch (err) {
            res.status(500).json({ message: 'Error sending OTP', error: err });
        }
    }

    /** POST /auth/verify-otp – verifies the OTP; returns a partial token if valid */
    async verifyOtp(req: Request, res: Response): Promise<void> {
        try {
            const { identifier, code } = req.body;

            const user = await userRepository.createQueryBuilder('user')
                .where('user.email = :id OR user.phone = :id', { id: identifier })
                .addSelect(['user.otpCode', 'user.otpExpiresAt'])
                .getOne();

            if (!user) {
                res.status(404).json({ message: 'User not found' });
                return;
            }

            if (user.otpCode !== code) {
                res.status(401).json({ message: 'Invalid OTP' });
                return;
            }

            if (!user.otpExpiresAt || user.otpExpiresAt < new Date()) {
                res.status(401).json({ message: 'OTP has expired. Please request a new one.' });
                return;
            }

            // Clear OTP after successful verification
            user.otpCode = null as any;
            user.otpExpiresAt = null as any;
            user.isEmailVerified = true;
            await userRepository.save(user);

            res.json({ verified: true, userId: user.id, isNewUser: !user.name });
        } catch (err) {
            res.status(500).json({ message: 'Error verifying OTP', error: err });
        }
    }

    /** POST /auth/complete-profile – sets name + password for newly verified users and returns JWT */
    async completeProfile(req: Request, res: Response): Promise<void> {
        try {
            const { userId, name, password } = req.body;

            const user = await userRepository.createQueryBuilder('user')
                .where('user.id = :userId', { userId })
                .addSelect('user.password')
                .getOne();

            if (!user) {
                res.status(404).json({ message: 'User not found' });
                return;
            }

            user.name = name;
            if (password) {
                user.password = await authService.hashPassword(password);
            }

            await userRepository.save(user);
            const token = await authService.generateToken(user);
            res.json({ token, role: user.role, name: user.name, email: user.email });
        } catch (err) {
            res.status(500).json({ message: 'Error completing profile', error: err });
        }
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // GOOGLE OAUTH
    // ─────────────────────────────────────────────────────────────────────────────

    async googleLogin(req: Request, res: Response): Promise<void> {
        const { redirectUrl } = req.query;
        const state = redirectUrl ? Buffer.from(redirectUrl as string).toString('base64') : '';

        const googleClient = getGoogleClient();
        const authorizeUrl = googleClient.generateAuthUrl({
            access_type: 'offline',
            scope: ['https://www.googleapis.com/auth/userinfo.profile', 'https://www.googleapis.com/auth/userinfo.email'],
            state: state,
            prompt: 'consent'
        });

        res.redirect(authorizeUrl);
    }

    async googleCallback(req: Request, res: Response): Promise<void> {
        try {
            const code = req.query.code as string;
            const state = req.query.state as string;
            const googleClient = getGoogleClient();

            // 1. Exchange code for tokens
            const { tokens } = await googleClient.getToken(code);
            googleClient.setCredentials(tokens);

            // 2. Fetch User Profile from Google
            const { data } = await googleClient.request<any>({ url: 'https://www.googleapis.com/oauth2/v3/userinfo' });
            const { email, name, picture, sub: googleId } = data;

            if (!email) {
                res.status(400).send('Google did not return an email address.');
                return;
            }

            // 3. Find or create user – link Google ID
            let wasJustCreated = false;
            let user = await userRepository.findOneBy({ email });
            if (!user) {
                wasJustCreated = true;   // definitive flag — no timing guesswork
                user = userRepository.create({
                    email,
                    name,
                    googleId,
                    profilePicture: picture,
                    password: 'google-sso-no-password',
                    role: UserRole.FREE,
                    isEmailVerified: true,
                });
            } else {
                // Update Google fields for existing users
                if (!user.name) user.name = name;
                if (!user.googleId) user.googleId = googleId;
                if (!user.profilePicture) user.profilePicture = picture;
            }
            await userRepository.save(user);

            // 4. Generate JWT with name
            const authToken = await authService.generateToken(user);

            // 5. Detect new user via explicit flag (not fragile timing)
            const isNewUser = wasJustCreated;

            // 6. Decode state → original returnUrl the user came from
            // Default returnUrl is relative (no host) so the callback page's router.push() applies basePath correctly
            let returnUrl = '/companies';
            if (state) {
                try {
                    const decoded = Buffer.from(state, 'base64').toString('ascii');
                    // Strip the basePath prefix if the frontend accidentally included it,
                    // so the callback page always receives a plain relative path (e.g. /companies)
                    const noBase = decoded.startsWith(FRONTEND_BASE_PATH)
                        ? decoded.slice(FRONTEND_BASE_PATH.length) || '/'
                        : decoded;
                    // Only accept relative paths (security: ignore external URLs)
                    returnUrl = noBase.startsWith('/') ? noBase : '/companies';
                } catch { /* fallback to default */ }
            }

            // 7. Redirect to React callback page which sets localStorage.
            // The callback URL must include the basePath (/unlisted) because this is a
            // full browser redirect (window.location) — Next.js router is not involved here.
            const finalRedirectUrl = `${FRONTEND_URL}${FRONTEND_BASE_PATH}/auth/callback?token=${authToken}&role=${user.role}&name=${encodeURIComponent(user.name || '')}&email=${encodeURIComponent(user.email)}&picture=${encodeURIComponent(user.profilePicture || '')}&isNewUser=${isNewUser}&redirectUrl=${encodeURIComponent(returnUrl)}`;

            res.redirect(finalRedirectUrl);
        } catch (err) {
            console.error('Google OAuth Error:', err);
            res.status(500).send('Authentication failed.');
        }
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // DEV UTILITY
    // ─────────────────────────────────────────────────────────────────────────────

    async devLogin(req: Request, res: Response): Promise<void> {
        try {
            const { email } = req.body;
            let user = await userRepository.findOneBy({ email });
            if (!user) {
                user = userRepository.create({
                    email,
                    name: 'Dev User',
                    password: 'dev-password',
                    role: UserRole.FREE,
                });
                await userRepository.save(user);
            }
            const token = await authService.generateToken(user);
            res.json({ token, role: user.role, name: user.name, email: user.email });
        } catch (err) {
            res.status(500).json({ message: 'Error in dev login', error: err });
        }
    }
}
