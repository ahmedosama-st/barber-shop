import { IsEmail, IsNotEmpty, IsOptional, MaxLength, MinLength } from 'class-validator';

export class SignInDto {

    @IsNotEmpty()
    @MinLength(9)
    @MaxLength(9)
    phoneNumber: string;

    @IsNotEmpty()
    @MinLength(6)
    password: string;

    @IsNotEmpty()
    @MinLength(1)
    @MaxLength(5)
    countryCode: string;
}