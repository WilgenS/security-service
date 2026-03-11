import { LoginProvider } from './login-provider.entity';
import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
} from 'typeorm';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ nullable: false })
    email: string;

    @Column({ nullable: true })
    name: string;

    @Column({ nullable: true })
    lastName: string;

    @Column({ nullable: false })
    password: string;

    @Column({ nullable: true })
    birthdate: string;

    @Column({ nullable: true })
    genderId: number;

    @Column({ nullable: true })
    phone: string;

    @Column({ nullable: true })
    image: string;

    @Column({ nullable: true })
    active: boolean;

    @Column({ default: false })
    isGuest: number;

    @Column({ nullable: true })
    verifyAccount: boolean;

    @Column({ nullable: true })
    providerId: number;

    @ManyToOne(() => LoginProvider, (provider) => provider.id)
    @JoinColumn({ name: 'providerId' })
    provider: LoginProvider;

    @Column({
        type: 'datetime',
        default: () => 'CURRENT_TIMESTAMP',
        name: 'created_at',
    })
    createdAt: Date;

    @UpdateDateColumn({ type: 'datetime', name: 'updated_at' })
    updatedAt: Date;
}