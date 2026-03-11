import { IsEmail, IsInt, IsNotEmpty, IsOptional, IsStrongPassword } from 'class-validator';

export class LogInDto {
    @IsEmail()
    email: string;

    @IsStrongPassword()
    password: string;
}