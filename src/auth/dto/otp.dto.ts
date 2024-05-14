import { IsEmail, IsNotEmpty, IsOptional, MaxLength, MinLength, minLength } from 'class-validator';

export class OtpDto {

    @IsNotEmpty()
    @MinLength(4)
    @MaxLength(4)
    otp: string;

    @IsNotEmpty()
    @MinLength(9)
    @MaxLength(9)
    phoneNumber: string;


    @IsNotEmpty()
    @MinLength(1)
    @MaxLength(5)
    countryCode: string;


}