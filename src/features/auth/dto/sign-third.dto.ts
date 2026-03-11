import { IsEmail, IsNotEmpty, IsOptional } from 'class-validator';

export class SignThirdDto {
    @IsEmail()
    email: string;

    @IsNotEmpty()
    provider?: string;

    @IsOptional()
    providerId?: number;

    @IsNotEmpty()
    name: string;

    @IsNotEmpty()
    lastName: string;

    @IsOptional()
    phone?: string;

    @IsOptional()
    image?: string;
}