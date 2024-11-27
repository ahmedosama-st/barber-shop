import {
  Body,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { SignupDto } from '../dto/signup.dto';
import { AuthService } from '../services/auth.service';
import { OtpDto } from '../dto/otp.dto';
import { SignInDto } from '../dto/sign-in.dto';
import { ForgetPasswordDto } from '../dto/forget-password.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserDto } from 'src/modules/user/dto/user.dto';

@Controller('auth')
@UsePipes(ValidationPipe)
export class AuthController {
  constructor(private _authService: AuthService) {}

  @Post('sign-up')
  @UseInterceptors(FileInterceptor('file'))
  async signUp(
    @Body() signupDto: SignupDto,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<{ user: UserDto; message: string }> {
    return await this._authService.signUp(signupDto, file);
  }

  @Post('sign-in')
  async signIn(
    @Body() signInDto: SignInDto,
  ): Promise<Promise<{ token: string }>> {
    return await this._authService.signIn(signInDto);
  }

  @Post('forget-password')
  async forgetPassword(
    @Body() forgetPasswordDto: ForgetPasswordDto,
  ): Promise<{ message: string }> {
    return await this._authService.forgetPassword(forgetPasswordDto);
  }

  @Post('forget-password-verify-otp')
  async verifyPasswordResetOtp(@Body() otpDto: OtpDto): Promise<string> {
    return await this._authService.verifyPasswordResetOtp(otpDto);
  }

  @Post('reset-password')
  async resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto,
  ): Promise<string> {
    return await this._authService.resetPassword(resetPasswordDto);
  }

  @Post('verify-otp')
  async verifyOtp(@Body() otpDto: OtpDto): Promise<{ message: string }> {
    return await this._authService.verifyOtp(otpDto);
  }
}
