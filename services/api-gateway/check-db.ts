import { AppDataSource } from './src/utils/database';
import { User } from './src/models/User';

async function check() {
    await AppDataSource.initialize();

    const userRepo = AppDataSource.getRepository(User);
    const users = await userRepo.find({ select: ['email', 'password', 'role'] });

    console.log(users);
    process.exit(0);
}

check().catch(console.error);
