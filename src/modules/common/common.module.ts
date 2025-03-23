import { Global, Logger, Module } from '@nestjs/common';
import { LoggerService } from '@common/logger.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { InfobipService } from '@common/infobip.service';
import { MinIoService } from '@common/minio.service';
import { FirebaseService } from '@common/firebase.service';
import { Cacheable } from 'cacheable';
import { createKeyv } from '@keyv/redis';
import { CacheService } from '@common/cache.service';
import { NotificationProcessor } from '@common/processors/notification.processor';
import { BullModule } from '@nestjs/bullmq';
import { QUEUES } from '@common/constants';
import { ScheduleModule } from '@nestjs/schedule';
import { SentryModule } from '@sentry/nestjs/setup';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { getPostgresDbConfig } from '@/database-connection';

@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      useFactory: async (configService: ConfigService) => {
        return {
          connection: {
            host: configService.get<string>('REDIS_HOST'),
            port: configService.get<number>('REDIS_PORT'),
          },
          defaultJobOptions: {
            attempts: 3,
            removeOnComplete: 1000,
            removeOnFail: 3000,
          },
        };
      },
      inject: [ConfigService],
    }),
    BullModule.registerQueue({ name: QUEUES.notifications }),
    ScheduleModule.forRoot(),
    SentryModule.forRoot(),
    ConfigModule.forRoot({ isGlobal: true }),
    EventEmitterModule.forRoot(),
    TypeOrmModule.forRootAsync({
      useFactory: async (configService: ConfigService) => {
        return (await getPostgresDbConfig(
          configService,
        )) as TypeOrmModuleOptions;
      },
      inject: [ConfigService],
    }),
  ],
  providers: [
    LoggerService,
    ConfigService,
    Logger,
    InfobipService,
    MinIoService,
    FirebaseService,
    CacheService,
    {
      provide: 'CACHE_INSTANCE',
      useFactory: (configService: ConfigService) => {
        const secondary = createKeyv(
          `redis://${configService.get<string>('REDIS_HOST')}:${configService.get<string>('REDIS_PORT')}`,
        );
        return new Cacheable({ secondary, ttl: '1m' });
      },
      inject: [ConfigService],
    },
    NotificationProcessor,
  ],
  exports: [
    LoggerService,
    InfobipService,
    MinIoService,
    CacheService,
    FirebaseService,
    'CACHE_INSTANCE',
    BullModule,
  ],
})
export class CommonModule {}
