import { AuthType, Infobip } from '@infobip-api/sdk';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { Cache } from 'cache-manager';
import { User } from '../../user/entities/user.entity';

@Injectable()
export class InfobipService {
  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: Cache) {}
  private readonly infobip = new Infobip({
    baseUrl: 'YOUR_BASE_URL',
    apiKey: 'YOUR_API_KEY',
    authType: AuthType.ApiKey,
  });

  async sendOtp(phoneNumber: string, id: string): Promise<any> {
    const otp = Math.floor(1000 + Math.random() * 9000);
    const cacheKey = `otp-${phoneNumber}-${id}`;
    if (this.checkIfOtpExists(cacheKey)) {
      return { message: 'OTP Already Exists' };
    }
    try {
      await this.cacheManager.set(cacheKey, otp, 180000); // <--- Change To 5Min
      await this.infobip.channels.sms.send({
        type: 'text',
        messages: [
          {
            destinations: [
              {
                to: phoneNumber,
              },
            ],
            from: 'Naima',
            text: 'Your OTP is ' + otp,
          },
        ],
      });
    } catch (error) {
      throw new InternalServerErrorException('Failed to send OTP');
    }
  }

  async verifyOtp(user: User, otp: string): Promise<boolean> {
    const { phoneNumber, id } = user;
    const cacheKey = `otp-${phoneNumber}-${id}`;
    if (this.checkIfOtpExists(cacheKey)) {
      throw new BadRequestException('OTP Expires');
    }
    const cacheOtp = await this.cacheManager.get(cacheKey);
    if (cacheOtp !== otp) {
      return false;
    }
    await this.cacheManager.del(cacheKey);
    return true;
  }

  async checkIfOtpExists(cacheKey: string): Promise<boolean> {
    const cacheOtp = await this.cacheManager.get(cacheKey);
    if (!cacheOtp) {
      return false;
    }
    return true;
  }
}
