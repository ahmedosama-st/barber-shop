import { AuthType, Infobip } from '@infobip-api/sdk';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { Cache } from 'cache-manager';
import { config } from 'dotenv';
import { UserDto } from '@modules/user/dto/user.dto';
import { ms } from '@common/helpers/helper-fns';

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
      await this.cacheManager.set(cacheKey, otp, ms('10m'));
      console.log('=>(infobip.service.ts:37) cacheKey', cacheKey);
      console.log(
        '=>(infobip.service.ts:38) cacheOtp',
        await this.cacheManager.get(cacheKey),
      );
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

  async verifyOtp(user: UserDto, otp: string): Promise<boolean> {
    const { countryCode, id } = user;
    const phoneNumber = countryCode + user.phoneNumber;
    const cacheKey = `otp-${phoneNumber}-${id}`;
    console.log('=>(infobip.service.ts:68) cacheKey', cacheKey);

    const cacheOtp = await this.checkIfOtpExists(cacheKey);

    console.log('=>(infobip.service.ts:78) cacheOtp', cacheOtp);

    if (!cacheOtp) {
      throw new BadRequestException('OTP Expired');
    }
    if (cacheOtp != otp) {
      return false;
    }

    // await this.cacheManager.del(cacheKey);

    return true;
  }

  async checkIfOtpExists(cacheKey: string): Promise<string | unknown> {
    return await this.cacheManager.get(cacheKey);
  }
}
