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
import { UserLoginRequest } from '@modules/auth/requests/user-login-request';
import { PhoneLoginRequest } from '@modules/auth/requests/phone-login.request';
import { ForgetPasswordDto } from '@modules/auth/dto/forget-password.dto';
import { OtpDto } from '@modules/auth/dto/otp.dto';
import { RequestNewOtpDto } from '@modules/auth/dto/request-new-otp.dto';
import { ResetPasswordDto } from '@modules/auth/dto/reset-password.dto';
import { GuestGuard } from '@/guards/guest.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('sign-up')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'User signup',
    type: CreateUserRequest,
  })
  @Public()
  @UseGuards(GuestGuard)
  @UseInterceptors(FileInterceptor('file'))
  async signUp(
    @UploadedFile() file: Express.Multer.File,
    @Body() createUserRequest: CreateUserRequest,
  ): Promise<{ user: any; message: string }> {
    const user = await this.authService.signUp(createUserRequest, file);

    return {
      user,
      message: 'User created successfully',
    };
  }
  @Post('sign-in')
  @ApiBody({ type: UserLoginRequest, description: 'User sign-in details' })
  @Public()
  async signIn(@Body() signInDto: UserLoginRequest) {
    const { user, tokens } = await this.authService.signIn(signInDto);

    await this.authService.storeRefreshToken(user.id, tokens.refreshToken);

    return tokens;
  }

  @Post('/phone-login')
  @ApiBody({
    type: PhoneLoginRequest,
    description: 'Phone login to receive OTP',
  })
  @Public()
  async phoneLogin(@Body() phoneLoginRequest: PhoneLoginRequest) {
    return await this.authService.phoneLogin(phoneLoginRequest);
  }

  @Post('/verify-otp')
  @Public()
  @UseGuards(GuestGuard)
  async verifyOtp(@Body() otpDto: OtpDto) {
    return this.authService.verifyOtp(otpDto);
  }

  @Post('/request-new-otp')
  @ApiBody({ type: RequestNewOtpDto, description: 'Request a new OTP' })
  @Public()
  @UseGuards(GuestGuard)
  async requestNewOtp(@Body() requestNewOtpDto: RequestNewOtpDto) {
    return this.authService.requestNewOtp(requestNewOtpDto);
  }

  @Post('forget-password')
  @ApiBody({ type: ForgetPasswordDto, description: 'Forgot password details' })
  @Public()
  @UseGuards(GuestGuard)
  async forgetPassword(
    @Body() forgetPasswordDto: ForgetPasswordDto,
  ): Promise<{ message: string }> {
    return await this.authService.forgetPassword(forgetPasswordDto);
  }

  @Public()
  @UseGuards(GuestGuard)
  @Post('forget-password-verify-otp')
  @ApiBody({ type: OtpDto, description: 'OTP for password reset' })
  async verifyPasswordResetOtp(@Body() otpDto: OtpDto): Promise<string> {
    return await this.authService.verifyPasswordResetOtp(otpDto);
  }

  @Post('reset-password')
  @ApiBody({ type: ResetPasswordDto, description: 'Reset password details' })
  @UseGuards(GuestGuard)
  @Public()
  async resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto,
  ): Promise<string> {
    return await this.authService.resetPassword(resetPasswordDto);
  }

  @Post('logout')
  async logout(@Body() body: { refreshToken: string }) {
    const { refreshToken } = body;

    // Invalidate the refresh token
    await this.authService.invalidateRefreshToken(refreshToken);
  }

  @Post('refresh')
  @Public()
  async refreshToken(@Body() body: { refreshToken: string }) {
    const { refreshToken } = body;

    // Validate the refresh token
    const user = await this.authService.validateRefreshToken(refreshToken);

    if (!user) throw new UnauthorizedException('Invalid refresh token');

    // Generate new tokens
    const { token, refreshToken: newRefreshToken } =
      await this.authService.generateTokens(user);

    // Update the refresh token in the database
    await this.authService.updateRefreshToken(user.id, newRefreshToken);

    // Return the new tokens
    return { token, refreshToken: newRefreshToken };
  }
}
