import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('sessions')
export class Session {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'device' })
    device: string;

    @Column()
    token: string;

    @Column({ name: 'userId' })
    userId: number;

    @Column({
        type: 'datetime',
        name: 'created_at',
        default: () => 'CURRENT_TIMESTAMP',
    })
    createdAt: Date;

    @Column({
        type: 'datetime',
        name: 'updated_at',
        default: () => 'CURRENT_TIMESTAMP',
        onUpdate: 'CURRENT_TIMESTAMP',
    })
    updatedAt: Date;
}