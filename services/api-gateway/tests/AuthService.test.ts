import { AuthService } from '../src/services/AuthService';
import jwt from 'jsonwebtoken';

describe('AuthService', () => {
    let authService: AuthService;

    beforeEach(() => {
        authService = new AuthService();
        process.env.JWT_SECRET = 'test_secret';
    });

    it('should generate a valid JWT token', async () => {
        const mockUser = { id: '123', email: 'test@example.com', role: 'free' } as any;
        const token = await authService.generateToken(mockUser);
        expect(token).toBeDefined();

        const decoded: any = jwt.verify(token, 'test_secret');
        expect(decoded.id).toBe('123');
        expect(decoded.email).toBe('test@example.com');
    });

    it('should hash and compare passwords correctly', async () => {
        const password = 'Password@123';
        const hash = await authService.hashPassword(password);
        expect(hash).not.toBe(password);

        const result = await authService.comparePassword(password, hash);
        expect(result).toBe(true);
    });

    it('should generate and verify MFA secrets', () => {
        const secret = authService.generateMfaSecret();
        expect(secret).toBeDefined();
        expect(secret.length).toBeGreaterThan(10);
    });
});
