import { ConfigService } from '@nestjs/config';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

export function getLocalPostgresDbConfig(configService: ConfigService) {
  return {
    type: 'postgres',
    host: configService.get<string>('POSTGRES_HOST'),
    port: configService.get<number>('POSTGRES_PORT') || 5432,
    username: configService.get<string>('POSTGRES_USER'),
    password: configService.get<string>('POSTGRES_PASSWORD'),
    database: configService.get<string>('POSTGRES_DATABASE'),
    entities: [__dirname + '/**/*.entity{.ts,.js}'],
    migrationsRun: true,
    migrationsTableName: 'migrations',
    migrations: [__dirname + '/migration/*{.ts,.js}'],
    synchronize: true, // set to false in production
    dropSchema: true,
    autoLoadEntities: true,
    keepConnectionAlive: true,
    logging: true,
    namingStrategy: new SnakeNamingStrategy(),
  };
}

export async function getPostgresDbConfig(configService: ConfigService) {
  return {
    type: 'postgres',
    host: configService.get<string>('POSTGRES_HOST'),
    port: configService.get<number>('POSTGRES_PORT') || 5432,
    username: configService.get<string>('POSTGRES_USER'),
    password: configService.get<string>('POSTGRES_PASSWORD'),
    database: configService.get<string>('POSTGRES_DATABASE'),
    entities: [__dirname + '/**/*.entity{.ts,.js}'],
    migrationsRun: true,
    migrationsTableName: 'migrations',
    migrations: [__dirname + '/migration/*{.ts,.js}'],
    synchronize: false, // set to false in production
    autoLoadEntities: true,
    keepConnectionAlive: true,
    logging: true,
    // namingStrategy: new SnakeNamingStrategy(), <== Cause Error In Testing Environment
    // TODO: Fix the naming strategy issue
  };
}
