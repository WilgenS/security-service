import { IsDate, IsNotEmpty } from "class-validator";

export class TokenUpdateDto {

    @IsNotEmpty()
    @IsDate()
    usedAt: Date;
}