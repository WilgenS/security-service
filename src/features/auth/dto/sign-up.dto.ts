import {
    IsEmail,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsStrongPassword,
} from 'class-validator';

export class SignUpDto {
    @IsEmail()
    email: string;

    @IsOptional()
    providerId?: number;

    @IsStrongPassword({
        minLength: 8,
        minLowercase: 1,
        minNumbers: 1,
        minSymbols: 1,
        minUppercase: 1,
    })
    password: string;

    @IsNotEmpty()
    name: string;

    @IsNotEmpty()
    lastName: string;

    @IsOptional()
    birthdate?: string;

    @IsInt()
    @IsOptional()
    genderId?: number;

    @IsOptional()
    phone?: string;

    @IsOptional()
    image?: string;
}