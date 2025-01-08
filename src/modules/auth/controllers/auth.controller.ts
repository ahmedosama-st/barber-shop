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
import { UserLoginRequest } from '../requests/user-login-request';
import { CreateUserRequest } from '../requests/create-user.request';
import { AuthService } from '../services/auth.service';
import { Public } from 'src/decorators/public.decorator';
import { ApiBody, ApiConsumes, ApiProperty, ApiTags } from '@nestjs/swagger';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private service: AuthService) {}

  @Public()
  @Post('sign-up')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'User signup',
    type: CreateUserRequest,
  })
  async signUp(
    @Body() signupDto: CreateUserRequest,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<{ user: UserDto; message: string }> {
    return await this.service.signUp(signupDto, file);
  }
  @Public()
  @Post('sign-in')
  @ApiBody({ type: UserLoginRequest, description: 'User sign-in details' })
  async signIn(
    @Body() signInDto: UserLoginRequest,
  ): Promise<Promise<{ token: string }>> {
    return await this.service.signIn(signInDto);
  }
  @Public()
  @Post('forget-password')
  @ApiBody({ type: ForgetPasswordDto, description: 'Forgot password details' })
  async forgetPassword(
    @Body() forgetPasswordDto: ForgetPasswordDto,
  ): Promise<{ message: string }> {
    return await this.service.forgetPassword(forgetPasswordDto);
  }
  @Public()
  @Post('forget-password-verify-otp')
  @ApiBody({ type: OtpDto, description: 'OTP for password reset' })
  async verifyPasswordResetOtp(@Body() otpDto: OtpDto): Promise<string> {
    return await this.service.verifyPasswordResetOtp(otpDto);
  }
  @Public()
  @Post('reset-password')
  @ApiBody({ type: ResetPasswordDto, description: 'Reset password details' })
  async resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto,
  ): Promise<string> {
    return await this.service.resetPassword(resetPasswordDto);
  }

  @Public()
  @Post('verify-otp')
  @ApiProperty({ type: OtpDto, description: 'OTP verification details' })
  async verifyOtp(
    @Body() otpDto: OtpDto,
  ): Promise<{ message: string; token: string }> {
    return await this.service.verifyOtp(otpDto);
  }
}
