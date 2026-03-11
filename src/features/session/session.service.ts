import { Injectable } from '@nestjs/common';
import { CreateSessionDto } from './dto/create-session.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Session } from './entities/session.entity';
import { Repository } from 'typeorm';

@Injectable()
export class SessionService {
    constructor(
        @InjectRepository(Session)
        private readonly repositorySession: Repository<Session>,
    ) { }

    create(createSessionDto: CreateSessionDto) {
        try {
            const newSession = this.repositorySession.create(createSessionDto);
            return this.repositorySession.save(newSession);
        } catch (error) {
            throw new Error(error)
        }
    }

    findAllSession(id: number) {
        return this.repositorySession.findOne({
            where: {
                userId: id,
            },
        });
    }

    remove(id: number, token: string) {
        try {
            return this.repositorySession.delete({
                userId: id,
                token: token,
            });

        } catch (error) {
            throw new Error(error)

        }
    }
}