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



@Injectable()
export class AuthService {


    constructor(@InjectRepository(UserEntity) private _userRepository: Repository<UserEntity>, private jwtService: JwtService, private _twilioService: TwilioService, private _redisService: RedisService) { }



    async signUp(signupDto: SignupDto): Promise<{ user: User; message: string }> {
        let phoneNumberWithCountryCode = `${signupDto.countryCode}${signupDto.phoneNumber}`;

        console.log('signupDto', signupDto);

        let findUser = await this._userRepository.findOne({
            where: [
                { email: signupDto.email },
                { phoneNumber: signupDto.phoneNumber }
            ]
        });

        console.log('findUser', findUser);

        if (findUser) {

            if (findUser.isActive == false) {
                await this._twilioService.create2FA(phoneNumberWithCountryCode);
                return {
                    user: findUser,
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

        const hashedPassword = await bcrypt.hash(signupDto.password, 10);


        const newUser = this._userRepository.create({
            ...signupDto,
            password: hashedPassword
        });
        await this._userRepository.save(newUser);
        await this._twilioService.create2FA(phoneNumberWithCountryCode);

        const { password, ...resultUser } = newUser; // Exclude password from the response object



        return {
            user: resultUser,
            message: 'User created successfully'
        }
    }



    async verifyOtp(otpDto: OtpDto): Promise<{ message: string }> {
        let phoneNumberWithCountryCode = `${otpDto.countryCode}${otpDto.phoneNumber}`;
        let result = await this._twilioService.verifyOtp(otpDto);;

        if (!result) {
            throw new ConflictException('Invalid OTP');
        }


        await this._userRepository.update({ phoneNumber: otpDto.phoneNumber }, { isActive: true });




        console.log('result', result);

        return {
            message: 'OTP verified successfully'
        }
    }
}
