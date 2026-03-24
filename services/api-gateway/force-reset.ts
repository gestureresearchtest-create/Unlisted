import { AppDataSource } from './src/utils/database';
import { User, UserRole } from './src/models/User';
import bcrypt from 'bcryptjs';

async function forceReset() {
    await AppDataSource.initialize();

    const userRepo = AppDataSource.getRepository(User);
    const hashedPassword = await bcrypt.hash('password123', 12);

    // Force set passwords for all 3 users
    const emails = ['admin@unlisted.com', 'ops@unlisted.com', 'investor@unlisted.com'];
    for (const email of emails) {
        let user = await userRepo.findOneBy({ email });
        if (user) {
            user.password = hashedPassword;
            await userRepo.save(user);
            console.log(`Reset password for ${email}`);
        } else {
            console.log(`User ${email} does not exist. Run seed first.`);
        }
    }

    process.exit(0);
}

forceReset().catch(console.error);
