import { IsNotEmpty, MaxLength, MinLength } from "class-validator";

export class ResetPasswordDto {



    @IsNotEmpty()
    token: string;


    @IsNotEmpty()
    password: string;


}