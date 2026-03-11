import { IsNotEmpty } from "class-validator";

export class CreateSessionDto {
    @IsNotEmpty()
    device: string;

    @IsNotEmpty()
    token: string;

    @IsNotEmpty()
    userId: number;
}