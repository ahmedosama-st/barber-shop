import {
  Body,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserDto } from '../../user/dto/user.dto';
import { ForgetPasswordDto } from '../dto/forget-password.dto';
import { OtpDto } from '../dto/otp.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { SignInDto } from '../dto/sign-in.dto';
import { SignupDto } from '../dto/signup.dto';
import { AuthService } from '../services/auth.service';
import { Public } from 'src/decorators/public.decorator';

@Controller('api/auth')
export class AuthController {
  constructor(private service: AuthService) {}

  @Public()
  @Post('sign-up')
  @UseInterceptors(FileInterceptor('file'))
  async signUp(
    @Body() signupDto: SignupDto,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<{ user: UserDto; message: string }> {
    return await this.service.signUp(signupDto, file);
  }

  @Post('sign-in')
  async signIn(
    @Body() signInDto: SignInDto,
  ): Promise<Promise<{ token: string }>> {
    return await this.service.signIn(signInDto);
  }

  @Post('forget-password')
  async forgetPassword(
    @Body() forgetPasswordDto: ForgetPasswordDto,
  ): Promise<{ message: string }> {
    return await this.service.forgetPassword(forgetPasswordDto);
  }

  @Post('forget-password-verify-otp')
  async verifyPasswordResetOtp(@Body() otpDto: OtpDto): Promise<string> {
    return await this.service.verifyPasswordResetOtp(otpDto);
  }

  @Post('reset-password')
  async resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto,
  ): Promise<string> {
    return await this.service.resetPassword(resetPasswordDto);
  }

  @Public()
  @Post('verify-otp')
  async verifyOtp(@Body() otpDto: OtpDto): Promise<{ message: string }> {
    return await this.service.verifyOtp(otpDto);
  }
}
