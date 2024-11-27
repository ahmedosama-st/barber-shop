import { ConflictException, Injectable } from '@nestjs/common';
import { SignupDto } from './dto/signup.dto';
import { User } from 'src/user/user.dto';
import { UserEntity } from 'src/user/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { TwilioService } from 'src/twilio/twilio.service';
import { RedisService } from 'src/redis/redis.service';
import { OtpDto } from './dto/otp.dto';
import { SignInDto } from './dto/sign-in.dto';
import { v4 as uuid } from 'uuid';
import { ForgetPasswordDto } from './dto/forget-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { MinIoService } from 'src/minio/minio.service';




@Injectable()
export class AuthService {


    constructor(@InjectRepository(UserEntity) private _userRepository: Repository<UserEntity>, private jwtService: JwtService, private _twilioService: TwilioService, private _redisService: RedisService,private _minIoService:MinIoService) { }



    async signUp(signupDto: SignupDto, file: Express.Multer.File): Promise<{ user: User; message: string }> {

        
        let phoneNumberWithCountryCode = `${signupDto.countryCode}${signupDto.phoneNumber}`;


        let findUser = await this._userRepository.findOne({
            where: [
                { email: signupDto.email },
                { phoneNumber: signupDto.phoneNumber }
            ]
        });


        if (findUser) {

            if (findUser.isActive == false) {
                await this._twilioService.create2FA(phoneNumberWithCountryCode);
                let { password, ...resultUser } = findUser; // Exclude password from the response object

                return {
                    user: resultUser,
                    message: 'Please verify your account'
                };
            } else {
                if (findUser.phoneNumber == signupDto.phoneNumber) { 
                    throw new ConflictException('Phone number already exists');
                } else {
                    throw new ConflictException('User with this email already exists');
                }

            } 
        }

        if(file) {
            this._minIoService.uploadFile(signupDto.bucketName,file)

        }

        const hashedPassword = await bcrypt.hash(signupDto.password, 10);


        const newUser = this._userRepository.create({
            ...signupDto,
            password: hashedPassword
        });
        await this._userRepository.save(newUser);
        await this._twilioService.create2FA(phoneNumberWithCountryCode);

        let { password, ...resultUser } = newUser; // Exclude password from the response object

        



        return {
            user: resultUser,
            message: 'User created successfully'
        }
    }


    async signIn(signInDto: SignInDto): Promise<{ token: string }> {
        const { password, phoneNumber, email } = signInDto;
        let findUser = await this._userRepository.findOne({
            where: [
                { phoneNumber: phoneNumber },
                { email: email }
            ]
        });
        if (!findUser) {
            throw new ConflictException('User with this phone number or email does not exist');
        }

        if (await bcrypt.compare(password, findUser.password)) {
            const payLoad = {
                id: findUser.id,
                email: findUser.email,
                userType: findUser.userType
            }
            return {
                token: this.jwtService.sign(payLoad, { secret: process.env.JWT_SECRET, expiresIn: '1d' })
            }
        }
        else {
            throw new ConflictException('Invalid phone number or password');
        }



    }





    async verifyOtp(otpDto: OtpDto): Promise<{ message: string }> {
        let result = await this._twilioService.verifyOtp(otpDto);

        if (!result) {
            throw new ConflictException('Invalid OTP');
        }
        await this._userRepository.update({ phoneNumber: otpDto.phoneNumber }, { isActive: true });
        return {
            message: 'OTP verified successfully'
        }
    }




    async generatePasswordResetToken(phoneNumber: string): Promise<string> {
        const user = await this._userRepository.findOne({ where: { phoneNumber } });
        console.log('user', user);

        if (!user) {
            throw new ConflictException('User not found.');
        }

        const resetToken = uuid();
        const expiration = new Date();
        expiration.setHours(expiration.getHours() + 10); 

        user.resetTokenPassword = resetToken;
        user.resetTokenExpirationPassword = expiration;
        await this._userRepository.save(user);

        return resetToken;
    }


    async forgetPassword(forgetPasswordDto: ForgetPasswordDto) {
        let phoneNumberWithCountryCode = `${forgetPasswordDto.countryCode}${forgetPasswordDto.phoneNumber}`;
        const token = await this.generatePasswordResetToken(forgetPasswordDto.phoneNumber);
        await this._twilioService.create2FA(phoneNumberWithCountryCode);
        return {
            message: 'OTP sent successfully'
        }
    }


    async verifyPasswordResetOtp(otpDto: OtpDto): Promise<string> {
        
        const user = await this._userRepository.findOne({ where:[{ phoneNumber: otpDto.phoneNumber }]}); // { phoneNumber: {otpDto.phoneNumber} });
        let result = await this._twilioService.verifyOtp(otpDto);

        console.log('result', result);
        console.log('user', user);
        
        

        if (!user || !result || user.resetTokenExpirationPassword < new Date()) {
            throw new ConflictException('Invalid OTP');
        }
        
        await this._userRepository.update({ phoneNumber: otpDto.phoneNumber }, { resetTokenPassword: null, resetTokenExpirationPassword: null });


        return this.jwtService.sign({
            id: user.id,
            otpVerified: true,
        }, {  expiresIn: '10m' })
    }



    async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<string> {
        try {
            const decoded = this.jwtService.verify(resetPasswordDto.token);
            if (!decoded.otpVerified) {
                throw new ConflictException('OTP verification required.');

            }

            const hashedPassword = await bcrypt.hash(resetPasswordDto.password, 10);
            console.log('userId', decoded);
            
            await this._userRepository.update({ id: decoded.id }, { password: hashedPassword });

            return 'Password reset successfully';
        } catch (error) {
            throw new ConflictException('Invalid or expired token.');

        }

    }
}
