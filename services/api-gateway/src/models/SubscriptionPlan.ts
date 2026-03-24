import {
    Entity, PrimaryGeneratedColumn, Column, CreateDateColumn
} from 'typeorm';

@Entity('subscription_plans')
export class SubscriptionPlan {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ unique: true })
    name!: string; // BASIC | PRO | ENTERPRISE

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    priceAmount!: number;

    @Column({ default: 'INR' })
    priceCurrency!: string;

    @Column({ default: 30 })
    durationDays!: number;

    @Column({ type: 'jsonb', default: {} })
    features!: {
        screener?: boolean;
        deals?: boolean;
        chatbot?: boolean;
        export?: boolean;
        apiAccess?: boolean;
        portfolio?: boolean;
        alerts?: boolean;
    };

    @Column({ default: true })
    isActive!: boolean;

    @CreateDateColumn()
    createdAt!: Date;
}
