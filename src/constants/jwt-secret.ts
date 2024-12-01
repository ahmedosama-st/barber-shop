import { config } from 'dotenv';
config();
export const jwtConstants = {
  secretAccess: process.env.JWT_SECRET,
  expiresInAccess: process.env.JWT_EXPIRES_IN,
  secretRefresh: process.env.JWT_REFRESH_SECRET,
  expiresInRefresh: process.env.JWT_REFRESH_EXPIRES_IN,
};
