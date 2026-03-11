import { ApiProperty } from '@nestjs/swagger';
import {
    IsString,
    IsNotEmpty,
    IsOptional,
    IsInt,
} from 'class-validator';


export class SearchUserDTO {
    @ApiProperty({ required: false })
    @IsInt()
    @IsNotEmpty()
    @IsOptional()
    id?: number;

    @ApiProperty({ required: false })
    @IsString()
    @IsNotEmpty()
    @IsOptional()
    name?: string;

    @ApiProperty({ required: false })
    @IsString()
    @IsNotEmpty()
    @IsOptional()
    email?: string;
}