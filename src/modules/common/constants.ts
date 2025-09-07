import { config } from 'dotenv';
import { ConfigService } from '@nestjs/config';

config();
const configService = new ConfigService();
export const jwtConstants = ((configService: ConfigService) => ({
  secretAccess: configService.get<string>('JWT_SECRET'),
  secretRefresh: configService.get<string>('JWT_REFRESH_SECRET'),
  expiresInAccess: configService.get<number>('JWT_EXPIRES_IN'),
  expiresInRefresh: configService.get<number>('JWT_REFRESH_EXPIRES_IN'),
}))(configService);

export const KSA_TIMEZONE = 'Asia/Riyadh';

export const QUEUES = {
  notifications: 'notifications',
  barbers: 'barbers',
  bookings: 'bookings',
};

export const FCM_TOKEN_VALIDATOR = {
  pattern: /^[a-zA-Z0-9:_-]+$/,
  options: {
    message:
      'Invalid token, please make sure you follow the format (alphanumeric characters, _, -, :)',
  },
};

export const MOBILE_NUMBER_COUNTRY_CODE_VALIDATOR = {
  pattern: /^\+\d{1,4}$/,
  options: {
    message:
      'Invalid country code, please make sure you follow the format (+1, +44, +966, +20)',
  },
};

export const MOBILE_NUMBER_VALIDATOR = {
  pattern: /^\d{7,15}$/,
  options: {
    message:
      'Invalid phone number, please make sure you follow the format (1234567, 123456789012345)',
  },
};

export const EARTH_RADIUS_KM = 6371;

export const WORKING_HOURS_VALIDATOR = {
  pattern: /^(?:[01]\d|2[0-3]):[0-5]\d$/,
  options: {
    message:
      'Invalid working hours format, please make sure you follow the format (HH:MM)',
  },
};

export const RATE_VALIDATOR = {
  pattern: /^(?:[0-4](?:\.[0-9])?|5(?:\.0)?)$/,
  options: {
    message: 'Invalid rate, please make sure you follow the format (X.X)',
  },
};

export const LATITUDE_VALIDATOR = {
  pattern: /^[-+]?([1-8]?[0-9](\.\d+)?|90(\.0+)?)$/,
  options: {
    message:
      'Invalid latitude, please make sure you follow the format (+/-XX.XXXX)',
  },
};

export const LONGITUDE_VALIDATOR = {
  pattern: /^[-+]?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)$/,
  options: {
    message:
      'Invalid longitude, please make sure you follow the format (+/-XXX.XXXX)',
  },
};

export const SAUDI_COMMERCIAL_REGISTRATION_VALIDATOR = {
  pattern: /^\d{10}$/,
  options: {
    message:
      'Invalid commercial registration number, must be exactly 10 digits',
  },
};

export const SAUDI_IBAN_VALIDATOR = {
  pattern: /^SA\d{22}$/,
  options: {
    message:
      'Invalid Saudi IBAN, must start with SA followed by 22 digits (24 characters total)',
  },
};
