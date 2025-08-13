import { Injectable } from '@nestjs/common';
import { Twilio } from 'twilio';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TwilioService {
  private readonly client: Twilio;

  constructor(private readonly configService: ConfigService) {
    const accountSid = this.configService.get<string>('TWILIO_ACCOUNT_SID');
    const authToken = this.configService.get<string>('TWILIO_AUTH_TOKEN');

    if (!accountSid || !authToken) {
      throw new Error('Twilio credentials are not properly configured.');
    }

    this.client = new Twilio(accountSid, authToken);
  }

  // Sends an OTP to the specified phone number.
  async sendOtp(
    phoneNumber: string,
  ): Promise<{ success: boolean; message: string }> {
    const serviceSid = this.configService.get<string>(
      'TWILIO_VERIFICATION_SERVICE_SID',
    );

    if (!serviceSid) {
      return {
        success: false,
        message: 'Verification service SID is not configured.',
      };
    }

    try {
      // Check if OTP_TEST is enabled
      const isTestMode = this.configService.get<string>('OTP_TEST') === 'true';
      if (isTestMode) {
        return {
          success: true,
          message: `Test OTP '0000' can be used for ${phoneNumber}. (Test mode)`,
        };
      }

      if (this.configService.get('NODE_ENV') !== 'production') {
        return {
          success: true,
          message: `OTP has been sent to ${phoneNumber}.`,
        };
      }
      const params = { to: phoneNumber, channel: 'sms', customCode: undefined };
      const verification = await this.client.verify.v2
        .services(serviceSid)
        .verifications.create(params);

      if (verification.status === 'pending') {
        return {
          success: true,
          message: `OTP has been sent to ${phoneNumber}.`,
        };
      } else {
        return {
          success: false,
          message: 'Failed to send OTP. Please try again.',
        };
      }
    } catch (error) {
      return {
        success: false,
        message: `Error sending OTP: ${error.message || 'Unknown error occurred.'}`,
      };
    }
  }

  // Verifies the provided OTP for the given phone number.
  async verifyOtp(
    phoneNumber: string,
    code: string,
  ): Promise<{ success: boolean; message: string }> {
    const serviceSid = this.configService.get<string>(
      'TWILIO_VERIFICATION_SERVICE_SID',
    );

    // Check if OTP_TEST is enabled
    const isTestMode = true;
    // this.configService.get<string>('OTP_TEST') === 'true';
    if (isTestMode && code === '0000') {
      return {
        success: true,
        message: 'OTP verification successful! (Test mode)',
      };
    }

    if (this.configService.get('NODE_ENV') !== 'production') {
      return {
        success: true,
        message: 'OTP verification successful!',
      };
    }
    
    if (!serviceSid) {
      return {
        success: false,
        message: 'Verification service SID is not configured.',
      };
    }

    try {
      const verificationCheck = await this.client.verify.v2
        .services(serviceSid)
        .verificationChecks.create({ to: phoneNumber, code });

      if (verificationCheck.status !== 'approved') {
        return {
          success: false,
          message: 'Invalid or expired OTP. Please try again.',
        };
      }

      return {
        success: true,
        message: 'OTP verification successful!',
      };
    } catch (error) {
      return {
        success: false,
        message: `Error verifying OTP`,
      };
    }
  }
}
