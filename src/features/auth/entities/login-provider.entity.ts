import { User } from './user.entity';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

@Entity('loginProvider')
export class LoginProvider {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ nullable: true })
    name: string;

    @Column({ nullable: true })
    key: string;

    @OneToMany(() => User, (user) => user.provider)
    users: User[];

    @Column({
        type: 'datetime',
        default: () => 'CURRENT_TIMESTAMP',
        name: 'createdAt',
    })
    createdAt: Date;
}