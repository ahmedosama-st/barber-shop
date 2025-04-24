import {
  Body,
  Controller,
  Post,
  UnauthorizedException,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { Public } from '@/decorators/public.decorator';
import { AuthService } from '@modules/auth/services/auth.service';
import { CreateUserRequest } from '@modules/auth/requests/create-user.request';
import { UserDto } from '@modules/user/dto/user.dto';
import { UserLoginRequest } from '@modules/auth/requests/user-login-request';
import { ForgetPasswordDto } from '@modules/auth/dto/forget-password.dto';
import { OtpDto } from '@modules/auth/dto/otp.dto';
import { ResetPasswordDto } from '@modules/auth/dto/reset-password.dto';
import { GuestGuard } from '@/guards/guest.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private service: AuthService) {}

  @Post('sign-up')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'User signup',
    type: CreateUserRequest,
  })
  @Public()
  @UseGuards(GuestGuard)
  async signUp(
    @Body() signupDto: CreateUserRequest,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<{ user: UserDto; message: string }> {
    return await this.service.signUp(signupDto, file);
  }
  @Post('sign-in')
  @ApiBody({ type: UserLoginRequest, description: 'User sign-in details' })
  @Public()
  async signIn(@Body() signInDto: UserLoginRequest) {
    const { user, tokens } = await this.service.signIn(signInDto);

    await this.service.storeRefreshToken(user.id, tokens.refreshToken);

    return tokens;
  }

  @Post('/verify-otp')
  @Public()
  @UseGuards(GuestGuard)
  async verifyOtp(@Body() otpDto: OtpDto) {
    return this.service.verifyOtp(otpDto);
  }

  @Post('forget-password')
  @ApiBody({ type: ForgetPasswordDto, description: 'Forgot password details' })
  @Public()
  @UseGuards(GuestGuard)
  async forgetPassword(
    @Body() forgetPasswordDto: ForgetPasswordDto,
  ): Promise<{ message: string }> {
    return await this.service.forgetPassword(forgetPasswordDto);
  }

  @Public()
  @UseGuards(GuestGuard)
  @Post('forget-password-verify-otp')
  @ApiBody({ type: OtpDto, description: 'OTP for password reset' })
  async verifyPasswordResetOtp(@Body() otpDto: OtpDto): Promise<string> {
    return await this.service.verifyPasswordResetOtp(otpDto);
  }

  @Post('reset-password')
  @ApiBody({ type: ResetPasswordDto, description: 'Reset password details' })
  @UseGuards(GuestGuard)
  async resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto,
  ): Promise<string> {
    return await this.service.resetPassword(resetPasswordDto);
  }

  @Post('logout')
  async logout(@Body() body: { refreshToken: string }) {
    const { refreshToken } = body;

    // Invalidate the refresh token
    await this.service.invalidateRefreshToken(refreshToken);
  }

  @Post('refresh')
  @Public()
  async refreshToken(@Body() body: { refreshToken: string }) {
    const { refreshToken } = body;

    // Validate the refresh token
    const user = await this.service.validateRefreshToken(refreshToken);

    if (!user) throw new UnauthorizedException('Invalid refresh token');

    // Generate new tokens
    const { token, refreshToken: newRefreshToken } =
      await this.service.generateTokens(user);

    // Update the refresh token in the database
    await this.service.updateRefreshToken(user.id, newRefreshToken);

    // Return the new tokens
    return { token, refreshToken: newRefreshToken };
  }
}
