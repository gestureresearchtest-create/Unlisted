import {
    Entity, PrimaryGeneratedColumn, Column,
    CreateDateColumn, UpdateDateColumn, OneToMany
} from 'typeorm';
import { CompanyUpdate } from './CompanyUpdate';

export enum CompanyStatus {
    INGESTED = 'INGESTED',
    DRAFT = 'DRAFT',
    PENDING_VERIFY = 'PENDING_VERIFY',
    PUBLISHED = 'PUBLISHED',
    REJECTED = 'REJECTED',
    ARCHIVED = 'ARCHIVED',
}

export enum CompanyStage {
    SEED = 'SEED',
    GROWTH = 'GROWTH',
    PRE_IPO = 'PRE_IPO',
}

@Entity('companies')
export class Company {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ unique: true })
    cin!: string;

    @Column({ nullable: true })
    pan!: string;

    @Column()
    name!: string;

    @Column({ nullable: true })
    sector!: string;

    @Column({ nullable: true })
    subSector!: string;

    @Column({ nullable: true, type: 'enum', enum: CompanyStage })
    stage!: CompanyStage;

    @Column({ nullable: true })
    city!: string;

    @Column({ nullable: true })
    state!: string;

    @Column({ nullable: true })
    foundedYear!: number;

    @Column({ nullable: true })
    website!: string;

    @Column({ nullable: true, type: 'text' })
    description!: string;

    // Financials stored as JSONB — array of { fy, revenue, ebitda, pat, netWorth }
    @Column({ type: 'jsonb', nullable: true })
    financials!: object[];

    // Directors
    @Column({ type: 'jsonb', nullable: true })
    directors!: object[];

    // Shareholding pattern — stored as { byYear: [...], summary: [...] }
    @Column({ type: 'jsonb', nullable: true })
    shareholders!: object;

    // Marquee Investors (>5% holders + directors)
    @Column({ type: 'jsonb', nullable: true })
    marqueeInvestors!: object[];

    // Funding Rounds (from securities_allotment)
    @Column({ type: 'jsonb', nullable: true })
    fundingRounds!: object[];

    // Valuation
    @Column({ nullable: true, type: 'decimal', precision: 20, scale: 2 })
    valuationInr!: number;

    @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
    ltp!: number; // Last Traded Price

    @Column({ nullable: true, type: 'decimal', precision: 10, scale: 2 })
    faceValue!: number;

    @Column({ nullable: true, type: 'decimal', precision: 20, scale: 2 })
    paidUpCapital!: number;

    @Column({ nullable: true, type: 'decimal', precision: 20, scale: 0 })
    totalShares!: number;

    @Column({ nullable: true })
    statusBadge!: string;

    // Key indicators from Probe API (revenue, profit, employee_count, etc. + financial scores)
    @Column({ type: 'jsonb', nullable: true })
    keyIndicators!: object;

    @Column({ nullable: true, type: 'text' })
    highlights!: string;

    @Column({ nullable: true })
    managementTeam!: string;

    @Column({ nullable: true })
    boardStructure!: string;

    @Column({ nullable: true })
    auditorName!: string;

    @Column({ nullable: true, type: 'text' })
    news!: string;

    @Column({ nullable: true, type: 'text' })
    faqs!: string;

    @Column({ nullable: true, type: 'text' })
    articles!: string;

    @Column({ type: 'jsonb', nullable: true })
    auditors!: Array<{
        fy: string;
        name: string;
        firm: string;
        membershipNo?: string;
        frn?: string; // Firm Registration Number
        isJoint?: boolean;
    }>;

    @Column({ type: 'jsonb', nullable: true })
    ipoDetails!: {
        timeline?: string;
        brlm?: string;
        details?: string;
        gmp?: string;
        priceBand?: { min: number; max: number };
        lotSize?: number;
        isIpoDeclared?: boolean;
    };

    @Column({ type: 'jsonb', nullable: true })
    scores!: { health?: string; governance?: string; cap?: string; compliance?: string; target?: string };

    @Column({ type: 'jsonb', nullable: true })
    marketPeers!: { unlisted?: string; listedAvg?: string; globalAvg?: string };

    // Ops metadata
    @Column({ nullable: true })
    registeredAddress!: string;

    @Column({ nullable: true })
    roc!: string; // Registrar of Companies

    @Column({ nullable: true })
    authorizedCapital!: string;

    @Column({
        type: 'enum',
        enum: CompanyStatus,
        default: CompanyStatus.INGESTED,
    })
    status!: CompanyStatus;

    @Column({ nullable: true, type: 'timestamptz' })
    publishedAt!: Date;

    @Column({ nullable: true })
    publishedBy!: string; // ops user id

    @OneToMany(() => CompanyUpdate, (u) => u.company)
    updates!: CompanyUpdate[];

    @Column({ type: 'jsonb', nullable: true })
    documents!: object[]; // Array of { name, url, type, uploadedAt }

    @Column({ nullable: true })
    logoUrl!: string;

    @Column({ nullable: true })
    bannerUrl!: string;

    @Column({ type: 'jsonb', nullable: true })
    chartData!: {
        priceHistory?: Array<{ date: string; price: number; label: string; faceValue?: number; premiumAmount?: number }>;
        ocfPatHistory?: Array<{ fy: string; ocf: number | ''; pat: number | ''; ratio: number; nature?: string }>;
        evEbitdaHistory?: Array<{ fy: string; ebitda: number | ''; debt: number | ''; cash: number | ''; nature: string }>;
        cmpOverride?: number;
    };

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt!: Date;

    @UpdateDateColumn({ type: 'timestamptz' })
    updatedAt!: Date;

    @Column({ nullable: true, type: 'timestamptz' })
    deletedAt!: Date | null;
}
