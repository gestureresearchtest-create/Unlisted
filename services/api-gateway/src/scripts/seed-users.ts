import { AppDataSource } from '../utils/database';
import { User, UserRole } from '../models/User';
import * as bcrypt from 'bcryptjs';

async function seed() {
    await AppDataSource.initialize();
    console.log('Database connected');

    const userRepo = AppDataSource.getRepository(User);

    // Create Admin
    const adminExists = await userRepo.findOneBy({ email: 'admin@unlisted.com' });
    if (!adminExists) {
        const hashedPassword = await bcrypt.hash('password123', 12);
        await userRepo.save(userRepo.create({
            email: 'admin@unlisted.com',
            password: hashedPassword,
            role: UserRole.ADMIN,
        }));
        console.log('Admin user created');
    }

    // Create Ops
    const opsExists = await userRepo.findOneBy({ email: 'ops@unlisted.com' });
    if (!opsExists) {
        const hashedPassword = await bcrypt.hash('password123', 12);
        await userRepo.save(userRepo.create({
            email: 'ops@unlisted.com',
            password: hashedPassword,
            role: UserRole.OPS,
        }));
        console.log('Ops user created');
    }

    // Create Investor (Premium)
    const investorExists = await userRepo.findOneBy({ email: 'investor@unlisted.com' });
    if (!investorExists) {
        const hashedPassword = await bcrypt.hash('password123', 12);
        await userRepo.save(userRepo.create({
            email: 'investor@unlisted.com',
            password: hashedPassword,
            role: UserRole.PREMIUM,
        }));
        console.log('Premium Investor created');
    }

    console.log('Done!');
    process.exit(0);
}

seed().catch(err => {
    console.error(err);
    process.exit(1);
});
