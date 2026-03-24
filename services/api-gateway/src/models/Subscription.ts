import {
    Entity, PrimaryGeneratedColumn, Column, ManyToOne,
    JoinColumn, CreateDateColumn, UpdateDateColumn
} from 'typeorm';
import { User } from './User';
import { SubscriptionPlan } from './SubscriptionPlan';

export enum SubscriptionStatus {
    PENDING = 'PENDING',
    ACTIVE = 'ACTIVE',
    GRACE_PERIOD = 'GRACE_PERIOD',
    EXPIRED = 'EXPIRED',
    CANCELLED = 'CANCELLED',
}

@Entity('subscriptions')
export class Subscription {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user!: User;

    @Column()
    userId!: string;

    @ManyToOne(() => SubscriptionPlan)
    @JoinColumn({ name: 'plan_id' })
    plan!: SubscriptionPlan;

    @Column()
    planId!: string;

    @Column({
        type: 'enum',
        enum: SubscriptionStatus,
        default: SubscriptionStatus.PENDING,
    })
    status!: SubscriptionStatus;

    @Column({ nullable: true, type: 'timestamptz' })
    startedAt!: Date;

    @Column({ nullable: true, type: 'timestamptz' })
    expiresAt!: Date;

    @Column({ nullable: true, type: 'timestamptz' })
    cancelledAt!: Date;

    @Column({ nullable: true })
    grantedBy!: string; // Admin user ID if manually granted

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt!: Date;

    @UpdateDateColumn({ type: 'timestamptz' })
    updatedAt!: Date;
}
