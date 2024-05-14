import { IsEmail, IsNotEmpty, IsOptional, MaxLength, MinLength } from 'class-validator';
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

    @IsNotEmpty()
    userType: UserType;
}