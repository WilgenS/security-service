import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Token } from "./entities/token.entity";
import { TokenCreateDto } from "./dto/token-create.dto";
import { TokenUpdateDto } from "./dto/token-update.dto";

@Injectable()
export class TokenService {
    constructor(
        @InjectRepository(Token)
        private readonly repositoryToken: Repository<Token>,
    ) { }

    async create(token: TokenCreateDto) {
        const hours = process.env.HOURS ? Number(process.env.HOURS) : 1;
        const tokenCreate: Partial<Token> = {
            ...token,
            createdAt: new Date(),
            expiredAt: new Date(Date.now() + hours * 60 * 60 * 1000)
        };
        const newToken = this.repositoryToken.create(tokenCreate);
        return this.repositoryToken.save(newToken);
    }

    async findByUserId(userId: number) {
        return this.repositoryToken.findOne({ where: { userId } });
    }

    async findByToken(token: string) {
        return this.repositoryToken.findOne({ where: { token } });
    }

    async deleteByUserId(userId: number) {
        return this.repositoryToken.delete({ userId });
    }

    async deleteByToken(token: string) {
        return this.repositoryToken.delete({ token });
    }

    async update(id: number, tokenUpdate: TokenUpdateDto) {
        return this.repositoryToken.update(id, tokenUpdate);
    }
}