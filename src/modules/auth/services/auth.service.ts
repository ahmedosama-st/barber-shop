import {
  BadRequestException,
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoggerService } from '@common/logger.service';
import { jwtConstants } from '@common/constants';
import { OtpDto } from '@modules/auth/dto/otp.dto';
import { ResetPasswordDto } from '@modules/auth/dto/reset-password.dto';
import { ForgetPasswordDto } from '@modules/auth/dto/forget-password.dto';
import { v4 as uuid } from 'uuid';
import { isEmail } from 'class-validator';
import { UserService } from '@modules/user/services/user.service';
import { MinIoService } from '@common/minio.service';
import { CreateUserRequest } from '@modules/auth/requests/create-user.request';
import { UserDto } from '@modules/user/dto/user.dto';
import { UserLoginRequest } from '@modules/auth/requests/user-login-request';
import { PhoneLoginRequest } from '@modules/auth/requests/phone-login.request';
import { Collection } from '@common/helpers/collection';
import { RolesEnum } from '@common/enums/roles.enum';
import { BarberService } from '@modules/barber/services/barber.service';
import { TwilioService } from '@common/twilio.service';
import { UUID } from '@common/types/uuid.type';
import { RequestNewOtpDto } from '@modules/auth/dto/request-new-otp.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly minioService: MinIoService,
    private jwtService: JwtService,
    private readonly logger: LoggerService,
    private readonly barberService: BarberService,
    private readonly twilioService: TwilioService,
  ) {}

  async signUp(
    createUserRequest: CreateUserRequest,
    file: Express.Multer.File,
  ): Promise<{ user: UserDto; message: string }> {
    const phoneNumberWithCountryCode = `${createUserRequest.countryCode}${createUserRequest.phoneNumber}`;

    const userExists = await this.userService.findOneBy({
      where: [
        { phoneNumber: createUserRequest.phoneNumber },
        { email: createUserRequest.email },
      ],
    });

    if (userExists) {
      this.logger.warn(
        `User with phone number ${createUserRequest.countryCode}${createUserRequest.phoneNumber} or email ${createUserRequest.email} already exists`,
      );
      throw new ConflictException('User already exists');
    }
    let pictureUrl;
    if (file) {
      pictureUrl = await this.minioService.uploadFile(file);
    }
    const newUser = await this.userService.create(
      createUserRequest,
      pictureUrl,
    );

    await this.twilioService.sendOtp(phoneNumberWithCountryCode);

    return {
      user: newUser,
      message: 'User created successfully',
    };
  }

  async signIn(userLoginRequest: UserLoginRequest) {
    const { password, identifier } = userLoginRequest;
    const user = await this.findUserByIdentifier(identifier);

    if (!user) {
      this.logger.warn(
        `User does not exist ${JSON.stringify(Collection.from(userLoginRequest).without(['password']).fold())}`,
      );
      throw new ConflictException(
        'User with this phone number or email does not exist',
      );
    }

    if (!user.isActive) {
      this.logger.warn(
        `User is not active ${JSON.stringify(Collection.from(userLoginRequest).without(['password']).fold())}`,
      );
      throw new ConflictException(
        'Account is not active please verify your phone number',
      );
    }

    if (this.hasDeviceTokenChanged(user, userLoginRequest)) {
      this.logger.log(
        `Device token changed ${JSON.stringify(userLoginRequest)}`,
      );
      await this.userService.addDeviceToken(
        user.id,
        userLoginRequest.deviceToken,
      );
    }

    if (!(await bcrypt.compare(password, user.password))) {
      throw new ConflictException('Invalid phone number or password');
    }

    return { user, tokens: await this.generateTokens(user) };
  }

  async phoneLogin(phoneLoginRequest: PhoneLoginRequest) {
    const { phoneNumber, countryCode, deviceToken } = phoneLoginRequest;
    const phoneNumberWithCountryCode = `${countryCode}${phoneNumber}`;

    const user = await this.findUserByIdentifier(phoneNumber);

    if (!user) {
      this.logger.warn(
        `User does not exist with phone number ${phoneNumberWithCountryCode}`,
      );
      throw new ConflictException('User with this phone number does not exist');
    }

    // Allow users with inactive accounts to verify their OTP
    const isVerificationNeeded = !user.isActive;

    if (
      deviceToken &&
      this.hasDeviceTokenChanged(user, { deviceToken } as any)
    ) {
      this.logger.log(
        `Device token changed for phone login ${JSON.stringify(phoneLoginRequest)}`,
      );
      await this.userService.addDeviceToken(user.id, deviceToken);
    }

    const otpResult = await this.twilioService.sendOtp(
      phoneNumberWithCountryCode,
    );

    if (!otpResult.success) {
      this.logger.error(
        `Failed to send OTP to ${phoneNumberWithCountryCode}: ${otpResult.message}`,
      );
      throw new ConflictException('Failed to send OTP. Please try again.');
    }

    this.logger.log(`OTP sent successfully to ${phoneNumberWithCountryCode}`);

    return {
      message: isVerificationNeeded
        ? `OTP has been sent to ${phoneNumberWithCountryCode}. Please verify your account.`
        : `OTP has been sent to ${phoneNumberWithCountryCode}`,
      isVerificationNeeded,
    };
  }

  async verifyOtp(otpDto: OtpDto): Promise<{ message: string; token: string }> {
    const user = await this.userService.findOneBy(
      {
        where: { phoneNumber: otpDto.phoneNumber },
      },
      { groups: ['internal'] },
    );
    if (!user) {
      throw new BadRequestException('User not found');
    }
    const verification = await this.twilioService.verifyOtp(
      `${user.countryCode}${user.phoneNumber}`,
      otpDto.otp,
    );

    if (!verification.success) {
      throw new ConflictException(verification.message);
    }

    await this.userService.update(user.id, {
      isActive: true,
    });

    const tokens = await this.generateTokens(user);

    await this.storeRefreshToken(user.id, tokens.refreshToken);

    return {
      message: 'OTP verified successfully',
      ...tokens,
    };
  }

  async requestNewOtp(
    requestNewOtpDto: RequestNewOtpDto,
  ): Promise<{ message: string; isVerificationNeeded: boolean }> {
    const { phoneNumber, countryCode } = requestNewOtpDto;
    const phoneNumberWithCountryCode = `${countryCode}${phoneNumber}`;

    const user = await this.userService.findOneBy(
      {
        where: { phoneNumber, isActive: false },
      },
      { groups: ['internal'] },
    );

    if (!user) {
      this.logger.warn(
        `User does not exist with phone number ${phoneNumberWithCountryCode}`,
      );
      throw new ConflictException('User with this phone number does not exist');
    }

    // Check if verification is needed (account is not active)
    const isVerificationNeeded = !user.isActive;

    const otpResult = await this.twilioService.sendOtp(
      phoneNumberWithCountryCode,
    );

    if (!otpResult.success) {
      this.logger.error(
        `Failed to send new OTP to ${phoneNumberWithCountryCode}: ${otpResult.message}`,
      );
      throw new ConflictException('Failed to send OTP. Please try again.');
    }

    this.logger.log(
      `New OTP sent successfully to ${phoneNumberWithCountryCode}`,
    );

    return {
      message: isVerificationNeeded
        ? `New OTP has been sent to ${phoneNumberWithCountryCode}. Please verify your account.`
        : `New OTP has been sent to ${phoneNumberWithCountryCode}`,
      isVerificationNeeded,
    };
  }

  async generatePasswordResetToken(phoneNumber: string): Promise<string> {
    const user = await this.userService.findOneBy(
      {
        where: { phoneNumber },
      },
      { groups: ['internal'] },
    );

    if (!user) {
      throw new ConflictException('User not found.');
    }

    const resetToken = uuid();
    const expiration = new Date();
    expiration.setHours(expiration.getHours() + 10);

    await this.userService.update(user.id, {
      resetTokenPassword: resetToken,
      resetTokenExpirationPassword: expiration,
    });

    return resetToken;
  }

  async forgetPassword(forgetPasswordDto: ForgetPasswordDto) {
    const user = await this.userService.findOneBy(
      {
        where: { phoneNumber: forgetPasswordDto.phoneNumber },
      },
      { groups: ['internal'] },
    );
    if (!user) {
      throw new BadRequestException('User not found');
    }
    const phoneNumberWithCountryCode = `${forgetPasswordDto.countryCode}${forgetPasswordDto.phoneNumber}`;
    await this.generatePasswordResetToken(forgetPasswordDto.phoneNumber);
    await this.twilioService.sendOtp(phoneNumberWithCountryCode);
    return {
      message: 'OTP sent successfully',
    };
  }

  async verifyPasswordResetOtp(otpDto: OtpDto): Promise<string> {
    const user = await this.userService.findOneBy(
      {
        where: { phoneNumber: otpDto.phoneNumber },
      },
      { groups: ['internal'] },
    );
    if (!user) {
      throw new BadRequestException('User not found');
    }
    const result = await this.twilioService.verifyOtp(
      `${user.countryCode}${user.phoneNumber}`,
      otpDto.otp,
    );

    if (!result || user.resetTokenExpirationPassword < new Date()) {
      throw new ConflictException('Invalid OTP');
    }
    await this.userService.update(user.id, {
      resetTokenPassword: null,
      resetTokenExpirationPassword: null,
    });

    return this.jwtService.sign(
      {
        id: user.id,
        otpVerified: true,
      },
      { expiresIn: '10m' },
    );
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<string> {
    try {
      const decoded = this.jwtService.verify(resetPasswordDto.token);
      if (!decoded.otpVerified) {
        throw new ConflictException('OTP verification required.');
      }
      const user = await this.userService.findOneBy(
        {
          where: { id: decoded.id },
        },
        { groups: ['internal'] },
      );
      if (!user) {
        throw new BadRequestException('User not found.');
      }

      await this.userService.update(user.id, {
        password: await bcrypt.hash(resetPasswordDto.password, 10),
      });
      return 'Password reset successfully';
    } catch (error) {
      throw new ConflictException('Invalid or expired token.');
    }
  }

  async generateTokens(user: UserDto) {
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      phoneNumber: user.phoneNumber,
      username: user.username,
    };
    if (user.role === RolesEnum.Barber) {
      try {
        const barber = await this.barberService.findOneBy({
          where: {
            user: { id: user.id },
          },
        });
        payload['barberId'] = barber.id;
      } catch (error) {
        // Barber record not found, continue without barberId
        this.logger.warn(`Barber record not found for user ${user.id}`);
      }
    }

    return {
      token: this.jwtService.sign(payload, {
        secret: jwtConstants.secretAccess,
        expiresIn: jwtConstants.expiresInAccess,
      }),
      refreshToken: this.jwtService.sign(payload, {
        secret: jwtConstants.secretRefresh,
        expiresIn: jwtConstants.expiresInRefresh,
      }),
    };
  }

  async invalidateRefreshToken(refreshToken: string): Promise<void> {
    const user = await this.userService.findOneBy(
      {
        where: { refreshToken },
      },
      { groups: ['internal'] },
    );

    if (!user) {
      throw new BadRequestException('User not found');
    }

    await this.userService.update(user.id, {
      refreshToken: null,
    });
  }

  async storeRefreshToken(id: UUID, refreshToken: string) {
    const user = await this.userService.findOneBy(
      {
        where: { id },
      },
      { groups: ['internal'] },
    );

    if (!user) {
      throw new BadRequestException('User not found');
    }

    await this.userService.update(id, {
      refreshToken,
    });
  }

  async validateRefreshToken(refreshToken: string): Promise<UserDto> {
    // Verify the refresh token
    try {
      this.jwtService.verify(refreshToken, {
        secret: jwtConstants.secretRefresh,
      });
    } catch (error) {
      throw new UnauthorizedException('Refresh token expired');
    }

    // Find the user with the matching refresh token
    const user = await this.userService.findOneBy(
      {
        where: { refreshToken },
      },
      { groups: ['internal'] },
    );

    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    return user; // Return the user ID if the token is valid
  }
  async updateRefreshToken(
    userId: UUID,
    newRefreshToken: string,
  ): Promise<void> {
    // Update the user's refresh token in the database
    await this.userService.update(userId, {
      refreshToken: newRefreshToken,
    });
  }

  private async findUserByIdentifier(identifier: string) {
    const whereClause = [];

    if (isEmail(identifier)) {
      // Identifier is an email
      whereClause.push({ email: identifier });
    } else {
      // Identifier is a phone number without a country code (e.g., 501234567)
      whereClause.push({ phoneNumber: identifier });
    }

    return this.userService.findOneBy(
      { where: whereClause, relations: ['deviceTokens'] },
      { groups: ['login'] },
    );
  }

  private hasDeviceTokenChanged(
    user: UserDto,
    userLoginRequest: UserLoginRequest,
  ): boolean {
    if (!user.deviceTokens.length && userLoginRequest.deviceToken) {
      return true;
    }

    if (user.deviceTokens.length && userLoginRequest.deviceToken) {
      return !user.deviceTokens.includes(userLoginRequest.deviceToken as any);
    }

    return false;
  }
}
