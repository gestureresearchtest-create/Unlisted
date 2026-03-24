import {
    Entity, PrimaryGeneratedColumn, Column,
    CreateDateColumn, ManyToOne, JoinColumn
} from 'typeorm';
import { Company } from './Company';

export enum UpdateType {
    NEWS = 'NEWS',
    RESEARCH = 'RESEARCH',
    COMPANY_UPDATE = 'COMPANY_UPDATE',
    ALERT = 'ALERT',
}

export enum UpdateVisibility {
    ALL = 'ALL',
    PREMIUM = 'PREMIUM',
    FREE = 'FREE',
}

@Entity('company_updates')
export class CompanyUpdate {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @ManyToOne(() => Company, (c) => c.updates, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'company_id' })
    company!: Company;

    @Column()
    companyId!: string;

    @Column({ type: 'enum', enum: UpdateType })
    type!: UpdateType;

    @Column()
    title!: string;

    @Column({ type: 'text' })
    content!: string;

    @Column({ nullable: true, type: 'text' })
    summary!: string; // AI summary or manual

    @Column({ nullable: true })
    sourceUrl!: string;

    @Column({
        type: 'enum',
        enum: UpdateVisibility,
        default: UpdateVisibility.ALL,
    })
    visibility!: UpdateVisibility;

    @Column({ default: false })
    isPublished!: boolean;

    @Column({ nullable: true, type: 'timestamptz' })
    publishedAt!: Date;

    @Column({ nullable: true })
    publishedBy!: string;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt!: Date;
}
