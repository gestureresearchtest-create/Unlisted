import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum UserRole {
    LOGGED_OUT = 'logged_out',
    FREE = 'free',
    PREMIUM = 'premium',
    OPS = 'ops',
    ADMIN = 'admin',
}

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ unique: true })
    email!: string;

    @Column({ select: false, nullable: true })
    password!: string;

    @Column({ nullable: true })
    name!: string;

    @Column({ nullable: true, unique: true })
    phone!: string;

    @Column({ nullable: true })
    googleId!: string;

    @Column({ nullable: true })
    profilePicture!: string;

    // OTP fields for email/phone verification
    @Column({ nullable: true, select: false })
    otpCode!: string;

    @Column({ nullable: true, type: 'timestamptz', select: false })
    otpExpiresAt!: Date;

    @Column({
        type: 'enum',
        enum: UserRole,
        default: UserRole.FREE,
    })
    role!: UserRole;

    @Column({ default: false })
    isEmailVerified!: boolean;

    @Column({ default: false })
    isMfaEnabled!: boolean;

    @Column({ select: false, nullable: true })
    mfaSecret!: string;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt!: Date;

    @UpdateDateColumn({ type: 'timestamptz' })
    updatedAt!: Date;
}
