import {
  BadRequestException,
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { InfobipService } from '../../shared/infobip/infobip.service';
import { MinIoService } from '../../shared/minio/minio.service';
import { UserDto } from '../../user/dto/user.dto';
import { UserService } from '../../user/services/user.service';
import { v4 as uuid } from 'uuid';
import { ForgetPasswordDto } from '../dto/forget-password.dto';
import { OtpDto } from '../dto/otp.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { SignInDto } from '../dto/sign-in.dto';
import { SignupDto } from '../dto/signup.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(forwardRef(() => UserService))
    private readonly _userService: UserService,
    @Inject(InfobipService)
    private readonly _infobipService: InfobipService,
    @Inject(MinIoService)
    private readonly _minIoService: MinIoService,
    private jwtService: JwtService,
  ) {}

  async signUp(
    signupDto: SignupDto,
    file: Express.Multer.File,
  ): Promise<{ user: UserDto; message: string }> {
    const phoneNumberWithCountryCode = `${signupDto.countryCode}${signupDto.phoneNumber}`;

    const findUser = await this._userService.repository.findOne({
      where: [
        { email: signupDto.email },
        { phoneNumber: signupDto.phoneNumber },
      ],
    });

    if (findUser) {
      if (findUser.isActive == false) {
        await this._infobipService.sendOtp(
          phoneNumberWithCountryCode,
          findUser.id,
        );
        delete findUser.password;
        return {
          user: findUser,
          message: 'Please verify your account',
        };
      } else {
        if (findUser.phoneNumber == signupDto.phoneNumber) {
          throw new ConflictException('Phone number already exists');
        } else {
          throw new ConflictException('User with this email already exists');
        }
      }
    }

    if (file) {
      // this._minIoService.uploadFile(signupDto.bucketName, file);
    }

    const hashedPassword = await bcrypt.hash(signupDto.password, 10);

    const newUser = this._userService.repository.create({
      ...signupDto,
      password: hashedPassword,
    });
    await this._userService.repository.save(newUser);
    await this._infobipService.sendOtp(phoneNumberWithCountryCode, newUser.id);
    delete newUser.password;

    return {
      user: newUser,
      message: 'User created successfully',
    };
  }

  async signIn(signInDto: SignInDto): Promise<{ token: string }> {
    const { password, phoneNumber, email } = signInDto;
    const findUser = await this._userService.repository.findOne({
      where: [{ phoneNumber: phoneNumber }, { email: email }],
    });
    if (!findUser) {
      throw new ConflictException(
        'User with this phone number or email does not exist',
      );
    }

    if (await bcrypt.compare(password, findUser.password)) {
      const payLoad = {
        id: findUser.id,
        email: findUser.email,
        userType: findUser.userType,
      };
      return {
        token: this.jwtService.sign(payLoad, {
          secret: process.env.JWT_SECRET,
          expiresIn: '1d',
        }),
      };
    } else {
      throw new ConflictException('Invalid phone number or password');
    }
  }

  async verifyOtp(otpDto: OtpDto): Promise<{ message: string; token: string }> {
    const user = await this._userService.repository.findOne({
      where: { phoneNumber: otpDto.phoneNumber },
    });
    if (!user) {
      throw new BadRequestException('User not found');
    }
    const result = await this._infobipService.verifyOtp(user, otpDto.otp);

    if (!result) {
      throw new ConflictException('Invalid OTP');
    }
    user.isActive = true;
    await this._userService.repository.save(user);
    const payLoad = {
      id: user.id,
      email: user.email,
      userType: user.userType,
    };
    return {
      message: 'OTP verified successfully',
      token: this.jwtService.sign(payLoad, {
        secret: process.env.JWT_SECRET,
        expiresIn: '1d',
      }),
    };
  }

  async generatePasswordResetToken(phoneNumber: string): Promise<string> {
    const user = await this._userService.repository.findOne({
      where: { phoneNumber },
    });

    if (!user) {
      throw new ConflictException('User not found.');
    }

    const resetToken = uuid();
    const expiration = new Date();
    expiration.setHours(expiration.getHours() + 10);

    user.resetTokenPassword = resetToken;
    user.resetTokenExpirationPassword = expiration;
    await this._userService.repository.save(user);

    return resetToken;
  }

  async forgetPassword(forgetPasswordDto: ForgetPasswordDto) {
    const user = await this._userService.repository.findOne({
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
    const user = await this._userService.repository.findOne({
      where: { phoneNumber: otpDto.phoneNumber },
    });
    if (!user) {
      throw new BadRequestException('User not found');
    }
    const result = await this._infobipService.verifyOtp(user, otpDto.otp);

    if (!result || user.resetTokenExpirationPassword < new Date()) {
      throw new ConflictException('Invalid OTP');
    }
    user.resetTokenPassword = null;
    user.resetTokenExpirationPassword = null;
    await this._userService.repository.save(user);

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
      const user = await this._userService.repository.findOne({
        where: { id: decoded.id },
      });
      if (!user) {
        throw new BadRequestException('User not found.');
      }

      const hashedPassword = await bcrypt.hash(resetPasswordDto.password, 10);
      user.password = hashedPassword;
      await this._userService.repository.save(user);
      return 'Password reset successfully';
    } catch (error) {
      throw new ConflictException('Invalid or expired token.');
    }
  }
}
