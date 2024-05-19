import { IsNotEmpty, MaxLength, MinLength } from "class-validator";

export class ForgetPasswordDto {



    @IsNotEmpty()
    @MinLength(9)
    @MaxLength(9)
    phoneNumber: string;


    @IsNotEmpty()
    @MinLength(1)
    @MaxLength(5)
    countryCode: string;


}