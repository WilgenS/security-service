import { IsNotEmpty, IsString } from "class-validator";

export class TokenCreateDto {
    @IsNotEmpty()
    @IsString()
    token: string;

    @IsNotEmpty()
    userId: number
}