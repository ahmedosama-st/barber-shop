import {
  BadRequestException,
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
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
import { InfobipService } from '@modules/shared/infobip/infobip.service';
import { MinIoService } from '@modules/shared/minio/minio.service';
import { CreateUserRequest } from '@modules/auth/requests/create-user.request';
import { UserDto } from '@modules/user/dto/user.dto';
import { UserLoginRequest } from '@modules/auth/requests/user-login-request';
import { Collection } from '@common/helpers/collection';
import { Roles } from '@common/enums/roles.enum';
import { BarberService } from '@modules/barber/services/barber.service';

@Injectable()
export class AuthService {
  constructor(
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(InfobipService)
    private readonly _infobipService: InfobipService,
    @Inject(MinIoService)
    private readonly _minIoService: MinIoService,
    private jwtService: JwtService,
    private readonly logger: LoggerService,
    private readonly barberService: BarberService,
  ) {}

  async signUp(
    createUserRequest: CreateUserRequest,
    file: Express.Multer.File,
  ): Promise<{ user: UserDto; message: string }> {
    const phoneNumberWithCountryCode = `${createUserRequest.countryCode}${createUserRequest.phoneNumber}`;

    if (file) {
      // this._minIoService.uploadFile(signupDto.bucketName, file);
    }

    const userExists = await this.userService.findOneBy({
      where: [
        { phoneNumber: createUserRequest.phoneNumber },
        { email: createUserRequest.email },
        { username: createUserRequest.username },
      ],
    });

    if (userExists) {
      this.logger.warn(
        `User already exists ${JSON.stringify(Collection.from(createUserRequest).without(['password']).fold())}`,
      );
      throw new ConflictException('User already exists');
    }
    const newUser = await this.userService.create(createUserRequest);

    await this._infobipService.sendOtp(phoneNumberWithCountryCode, newUser.id);

    return {
      user: newUser,
      message: 'User created successfully',
    };
  }

  async signIn(
    userLoginRequest: UserLoginRequest,
  ): Promise<{ token: string; refreshToken: string }> {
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

    return this.generateTokens(user);
  }

  async verifyOtp(otpDto: OtpDto): Promise<{ message: string; token: string }> {
    const user = await this.userService.findOneBy({
      where: { phoneNumber: otpDto.phoneNumber },
    });
    if (!user) {
      throw new BadRequestException('User not found');
    }
    const verification = await this._infobipService.verifyOtp(user, otpDto.otp);

    if (!verification) {
      throw new ConflictException('Invalid OTP');
    }

    await this.userService.update(user.id, {
      isActive: true,
    });

    const payLoad = {
      id: user.id,
      email: user.email,
      phoneNumber: user.phoneNumber,
      username: user.username,
      userType: user.role,
    };
    return {
      message: 'OTP verified successfully',
      token: this.jwtService.sign(payLoad, {
        secret: jwtConstants.secretAccess,
        expiresIn: jwtConstants.expiresInAccess,
      }),
    };
  }

  async generatePasswordResetToken(phoneNumber: string): Promise<string> {
    const user = await this.userService.findOneBy({
      where: { phoneNumber },
    });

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
    const user = await this.userService.findOneBy({
      where: { phoneNumber: forgetPasswordDto.phoneNumber },
    });
    if (!user) {
      throw new BadRequestException('User not found');
    }
    const phoneNumberWithCountryCode = `${forgetPasswordDto.countryCode}${forgetPasswordDto.phoneNumber}`;
    await this.generatePasswordResetToken(forgetPasswordDto.phoneNumber);
    await this._infobipService.sendOtp(phoneNumberWithCountryCode, user.id);
    return {
      message: 'OTP sent successfully',
    };
  }

  async verifyPasswordResetOtp(otpDto: OtpDto): Promise<string> {
    const user = await this.userService.findOneBy({
      where: { phoneNumber: otpDto.phoneNumber },
    });
    if (!user) {
      throw new BadRequestException('User not found');
    }
    const result = await this._infobipService.verifyOtp(user, otpDto.otp);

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
      const user = await this.userService.findOneBy({
        where: { id: decoded.id },
      });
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
      userType: user.role,
      phoneNumber: user.phoneNumber,
      username: user.username,
    };
    if ([Roles.Barber, Roles.Manager, Roles.Owner].includes(user.role)) {
      const barber = await this.barberService.findOneBy({
        where: {
          user: { id: user.id },
        },
      });

      payload['barberId'] = barber.id;
      payload['barberName'] = barber.name;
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

  private async findUserByIdentifier(identifier: string) {
    const whereClause = [];

    if (isEmail(identifier)) {
      // Identifier is an email
      whereClause.push({ email: identifier });
    } else if (/^(\+966)(5\d{8})$/.test(identifier)) {
      // Identifier is a phone number with a country code (e.g., +966501234567)
      const match = identifier.match(/^(\+966)(5\d{8})$/);
      if (match) {
        const [, countryCode, phoneNumber] = match;
        whereClause.push({ countryCode, phoneNumber });
      }
    } else if (/^5\d{8}/.test(identifier)) {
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
