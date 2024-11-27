import { DataSource } from 'typeorm';
import { config } from 'dotenv';
config();

export const connectionSource = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT || 5432),
  username: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DATABASE,
  entities: ['src/**/*.entity{.ts,.js}'],
  migrations: ['src/migration/*.{ts,js}'],
  migrationsTableName: 'migrations',
  migrationsRun: process.env.RUN_MIGRATIONS == 'true',
  synchronize: false,
  extra: {
    ssl:
      process.env.NODE_ENV === 'production'
        ? { rejectUnauthorized: false }
        : false,
  },
});
