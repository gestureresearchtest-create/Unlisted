import { AppDataSource } from './src/utils/database';
import { User } from './src/models/User';
import bcrypt from 'bcryptjs';

async function testLogin() {
    await AppDataSource.initialize();
    console.log('DB connected');

    const userRepo = AppDataSource.getRepository(User);

    // Simulate exactly what AuthController.login does
    const email = 'admin@unlisted.com';
    const password = 'password123';

    const user = await userRepo.createQueryBuilder('user')
        .where('user.email = :email', { email })
        .addSelect('user.password')
        .getOne();

    if (!user) {
        console.log('❌ User not found in DB!');
        process.exit(1);
    }

    console.log('✅ User found:', user.email, '| role:', user.role);
    console.log('   Stored hash:', user.password);

    const match = await bcrypt.compare(password, user.password);
    console.log(`   bcrypt.compare("${password}", hash) =`, match);

    if (!match) {
        console.log('\n🔄 Resetting password to "password123"...');
        const newHash = await bcrypt.hash('password123', 12);
        user.password = newHash;
        await userRepo.save(user);
        console.log('✅ Password reset done. New hash:', newHash);

        // Verify
        const verifyMatch = await bcrypt.compare('password123', newHash);
        console.log('   Verification after reset:', verifyMatch);
    } else {
        console.log('✅ Password matches! Login should work.');
    }

    process.exit(0);
}

testLogin().catch(err => {
    console.error(err);
    process.exit(1);
});
