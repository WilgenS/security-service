import { TokensService } from "./tokens.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Token } from "./entities/token.entity";
import { Module } from "@nestjs/common";

@Module({
    imports: [
        TypeOrmModule.forFeature([Token]),
    ],
    providers: [TokensService],
})
export class TokensModule { }   