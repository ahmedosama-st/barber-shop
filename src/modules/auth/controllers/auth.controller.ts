import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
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
import { Response } from 'express';
import { ms } from '@common/helpers/helper-fns';
import { TwilioService } from '@common/twilio.service';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private service: AuthService,
    private readonly twilioService: TwilioService,
  ) {}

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
  async signIn(
    @Body() signInDto: UserLoginRequest,
    @Res() res: Response,
  ): Promise<Response> {
    const tokens = await this.service.signIn(signInDto);

    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: ms('14d'),
    });

    return res.json({ token: tokens.token });
  }

  @Get('/verify-otp')
  @Public()
  @UseGuards(GuestGuard)
  async verifyOtp(otpDto: OtpDto) {
    return this.twilioService.verifyOtp(
      `${otpDto.countryCode}${otpDto.phoneNumber}`,
      otpDto.otp,
    );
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

  @Post('refresh')
  async refresh(@Req() req, @Res() res) {
    const { token, refreshToken } = await this.service.generateTokens(req.user);

    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: ms('14d'),
    });

    return res.json({ token });
  }
}
