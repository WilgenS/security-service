import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Token {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    token: string;

    @Column()
    userId: number;

    @Column()
    createdAt: Date;

    @Column()
    expiredAt: Date;

    @Column({ nullable: true })
    usedAt?: Date;
}