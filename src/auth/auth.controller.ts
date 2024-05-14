import { Body, Controller, Post, UsePipes, ValidationPipe } from '@nestjs/common';
import { SignupDto } from './dto/signup.dto';
import { User } from 'src/user/user.dto';
import { AuthService } from './auth.service';
import { OtpDto } from './dto/otp.dto';

@Controller('auth')
@UsePipes(ValidationPipe)
export class AuthController {

    constructor(private _authService: AuthService) { }


    @Post('sign-up')
    async signUp(@Body() signupDto: SignupDto): Promise<{ user: User; message: string }> {
        return await this._authService.signUp(signupDto);
    }


    @Post('verify-otp')
    async verifyOtp(@Body() otpDto: OtpDto): Promise<{ message: string }> {
        return await this._authService.verifyOtp(otpDto);
    }
}
