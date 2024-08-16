import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { UserType } from 'src/user/user-type.enum';

export class SignupDto {

    @IsEmail()
    email: string;

    @IsNotEmpty()
    @MinLength(6)
    password: string;

    @IsNotEmpty()
    @MinLength(9)
    @MaxLength(9)
    phoneNumber: string;

    @IsNotEmpty()
    @MinLength(1)
    @MaxLength(5)
    countryCode: string;

    @IsNotEmpty()
    userName: string;

    @IsOptional()
    personalImage?: string;

    @IsOptional()
    bucketName?: string;

    @IsNotEmpty()
    userType: UserType;



}