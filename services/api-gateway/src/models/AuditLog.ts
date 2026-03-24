import {
    Entity, PrimaryGeneratedColumn, Column,
    CreateDateColumn, ManyToOne, JoinColumn
} from 'typeorm';
import { User } from './User';

@Entity('audit_logs')
export class AuditLog {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    userId!: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'userId' })
    user!: User;

    @Column()
    action!: string; // e.g., 'COMPANY_CREATE', 'USER_ROLE_UPDATE', 'PLAN_EDIT'

    @Column()
    entityType!: string; // e.g., 'Company', 'User', 'SubscriptionPlan'

    @Column({ nullable: true })
    entityId!: string;

    @Column({ type: 'jsonb', nullable: true })
    oldValues!: any;

    @Column({ type: 'jsonb', nullable: true })
    newValues!: any;

    @Column({ nullable: true })
    ipAddress!: string;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt!: Date;
}
