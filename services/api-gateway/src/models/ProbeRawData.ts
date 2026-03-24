import {
    Entity, PrimaryGeneratedColumn, Column,
    CreateDateColumn, Index,
} from 'typeorm';

export enum MappingStatus {
    PENDING = 'PENDING',
    MAPPED   = 'MAPPED',
    FAILED   = 'FAILED',
    SKIPPED  = 'SKIPPED',
}

/**
 * Stores the raw, unmodified JSON response from the Probe API.
 *
 * This is the "source of truth" layer — it never gets overwritten after the
 * first write.  All downstream mapping (→ companies table) reads from here,
 * so if the mapping logic changes we can re-run it without burning API quota.
 *
 * One row per fetch attempt.  Multiple rows for the same CIN are fine —
 * they form a fetch history.
 */
@Entity('probe_raw_data')
export class ProbeRawData {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    /** The company's 21-character Corporate Identification Number */
    @Column({ length: 21 })
    @Index()
    cin!: string;

    /** UTC timestamp when we called Probe API */
    @Column({ type: 'timestamptz' })
    fetchedAt!: Date;

    /** Probe API version used (e.g. "1.3") */
    @Column({ default: '1.3' })
    apiVersion!: string;

    /** HTTP status code from Probe (200, 404, 429, etc.) */
    @Column({ default: 200 })
    statusCode!: number;

    /**
     * The complete, unmodified Probe API response body.
     * Stored as JSONB — never modified after insert.
     */
    @Column({ type: 'jsonb' })
    rawPayload!: object;

    /**
     * Whether the raw payload has successfully been mapped into the
     * companies table.  PENDING → MAPPED on success, FAILED on error.
     */
    @Column({
        type: 'enum',
        enum: MappingStatus,
        default: MappingStatus.PENDING,
    })
    mappingStatus!: MappingStatus;

    /** Reference to companies.id once mapping succeeds */
    @Column({ nullable: true, type: 'uuid' })
    mappedCompanyId!: string | null;

    /** Human-readable error message if mappingStatus = FAILED */
    @Column({ nullable: true, type: 'text' })
    mappingError!: string | null;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt!: Date;
}
