import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import * as otplib from 'otplib';
import { User } from '../models/User';
import { AppDataSource } from '../utils/database';
import * as crypto from 'crypto';

export class AuthService {
    private userRepository = AppDataSource.getRepository(User);

    async generateToken(user: User): Promise<string> {
        return jwt.sign(
            { id: user.id, email: user.email, role: user.role, name: user.name || '' },
            process.env.JWT_SECRET || 'secret',
            { expiresIn: '30d' } // Persistent 30-day session
        );
    }

    async hashPassword(password: string): Promise<string> {
        return bcrypt.hash(password, 12);
    }

    async comparePassword(password: string, hashed: string): Promise<boolean> {
        return bcrypt.compare(password, hashed);
    }

    generateMfaSecret(): string {
        return otplib.authenticator.generateSecret();
    }

    generateMfaQrCode(email: string, secret: string): string {
        return otplib.authenticator.keyuri(email, 'UnlistedPlatform', secret);
    }

    verifyMfaToken(token: string, secret: string): boolean {
        return otplib.authenticator.verify({ token, secret });
    }

    // Generate a 6-digit OTP and set expiry (10 minutes)
    generateOtp(): { code: string; expiresAt: Date } {
        const code = crypto.randomInt(100000, 999999).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
        return { code, expiresAt };
    }

    // NOTE: In production, integrate SendGrid / AWS SES / Twilio here.
    async sendOtpEmail(email: string, code: string): Promise<void> {
        console.log(`\n===================================`);
        console.log(`OTP for ${email}: ${code}`);
        console.log(`===================================\n`);
        // TODO: Replace with real email send via SendGrid / AWS SES
    }

    async sendOtpSms(phone: string, code: string): Promise<void> {
        console.log(`\n===================================`);
        console.log(`OTP SMS for ${phone}: ${code}`);
        console.log(`===================================\n`);
        // TODO: Replace with real SMS via Twilio / MSG91
    }
}
