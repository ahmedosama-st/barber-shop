import { DataSource } from 'typeorm';
import 'tsconfig-paths/register';
import { config } from 'dotenv';
import { ConfigService } from '@nestjs/config';

config();

const configService = new ConfigService();

export const connectionSource = new DataSource({
  type: 'postgres',
  host: configService.get<string>('POSTGRES_HOST'),
  port: configService.get<number>('POSTGRES_PORT'),
  username: configService.get<string>('POSTGRES_USER'),
  password: configService.get<string>('POSTGRES_PASSWORD'),
  database: configService.get<string>('POSTGRES_DATABASE'),
  entities: ['src/**/*.entity{.ts,.js}'],
  migrations: ['src/migration/*.{ts,js}'],
  migrationsTableName: 'migrations',
  migrationsRun: configService.get('NODE_ENV') !== 'production',
  synchronize: configService.get<string>('NODE_ENV') !== 'production',
  extra: {
    ssl:
      configService.get<string>('NODE_ENV') === 'production'
        ? { rejectUnauthorized: false }
        : false,
  },
});
