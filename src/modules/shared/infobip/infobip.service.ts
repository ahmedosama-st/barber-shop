import { AuthType, Infobip } from '@infobip-api/sdk';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { Cache } from 'cache-manager';
import { UserEntity } from '../../user/entities/user.entity';
import { config } from 'dotenv';

config();

@Injectable()
export class InfobipService {
  private readonly infobip = new Infobip({
    baseUrl: process.env.INFOBIP_BASE_URL,
    apiKey: process.env.INFOBIP_API_KEY,
    authType: AuthType.ApiKey,
  });

  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: Cache) {}

  async sendOtp(phoneNumber: string, id: string): Promise<any> {
    // const otp = Math.floor(1000 + Math.random() * 9000);
    const otp = '0000'; // TODO: Change when message service is available
    const cacheKey = `otp-${phoneNumber}-${id}`;

    const cache = (await this.checkIfOtpExists(cacheKey)) as string;
    if (cache) {
      return { message: 'OTP Already Exists' };
    }
    try {
      await this.cacheManager.set(cacheKey, otp, 180000); // <--- Change To 5Min
      // const response = await this.infobip.channels.sms.send({
      //   type: 'text',
      //   messages: [
      //     {
      //       destinations: [
      //         {
      //           to: phoneNumber,
      //         },
      //       ],
      //       from: 'Naima',
      //       text: 'Your OTP is ' + otp,
      //     },
      //   ],
      // });

      // const response = await this.infobip.channels.whatsapp.send({
      //   type: 'text',
      //   from: process.env.INFOBIP_PHONE_NUMBER,
      //   to: phoneNumber,
      //   content: {
      //     text: 'Your OTP is ' + otp,
      //   },
      // });
    } catch (error) {
      throw new InternalServerErrorException('Failed to send OTP');
    }
  }

  async verifyOtp(user: UserEntity, otp: string): Promise<boolean> {
    const { countryCode, id } = user;
    const phoneNumber = countryCode + user?.phoneNumber;
    const cacheKey = `otp-${phoneNumber}-${id}`;
    if (!this.checkIfOtpExists(cacheKey)) {
      throw new BadRequestException('OTP Expires');
    }
    const cacheOtp = await this.cacheManager.get(cacheKey);
    if (cacheOtp != otp) {
      return false;
    }
    await this.cacheManager.del(cacheKey);
    return true;
  }

  async checkIfOtpExists(cacheKey: string): Promise<string | unknown> {
    const cacheOtp = await this.cacheManager.get(cacheKey);
    return cacheOtp;
  }
}
