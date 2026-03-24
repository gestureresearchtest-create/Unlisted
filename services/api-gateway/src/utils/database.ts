import { DataSource } from 'typeorm';
import { User } from '../models/User';
import { Company } from '../models/Company';
import { CompanyUpdate } from '../models/CompanyUpdate';
import { SubscriptionPlan } from '../models/SubscriptionPlan';
import { Subscription } from '../models/Subscription';
import { AuditLog } from '../models/AuditLog';
import { ProbeRawData } from '../models/ProbeRawData';
import dotenv from 'dotenv';

dotenv.config();

export const AppDataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USER || 'platform_user',
    password: process.env.DB_PASSWORD || 'platform_password',
    database: process.env.DB_NAME || 'unlisted_platform',
    synchronize: true, // Auto-creates tables in dev — disable in production
    logging: false,
    entities: [User, Company, CompanyUpdate, SubscriptionPlan, Subscription, AuditLog, ProbeRawData],
    migrations: [],
    subscribers: [],
});

const seedPlans = async () => {
    const planRepo = AppDataSource.getRepository(SubscriptionPlan);
    const count = await planRepo.count();
    if (count === 0) {
        console.log('🌱 Seeding default subscription plans...');
        const plans = [
            planRepo.create({
                name: 'Free',
                priceAmount: 0,
                durationDays: 365,
                features: {
                    screener: true,
                    deals: false,
                    chatbot: false,
                    alerts: false,
                    portfolio: false
                },
                isActive: true
            }),
            planRepo.create({
                name: 'Premium',
                priceAmount: 9999,
                durationDays: 365,
                features: {
                    screener: true,
                    deals: true,
                    chatbot: true,
                    alerts: true,
                    portfolio: true,
                    apiAccess: true
                },
                isActive: true
            })
        ];
        await planRepo.save(plans);
        console.log('✅ Subscription plans seeded');
    }
};

export const initializeDatabase = async () => {
    try {
        await AppDataSource.initialize();
        console.log('✅ Database connected: PostgreSQL');
        await seedPlans();
    } catch (err) {
        console.error('❌ Database connection error:', err);
        process.exit(1);
    }
};
