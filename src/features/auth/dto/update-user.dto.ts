import { IsInt, IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateUserDto {
    @IsNotEmpty()
    name: string;

    @IsNotEmpty()
    lastName: string;

    @IsNotEmpty()
    birthdate?: string;

    @IsInt()
    @IsNotEmpty()
    genderId?: number;

    @IsNotEmpty()
    phone?: string;

    @IsOptional()
    image?: string;
}