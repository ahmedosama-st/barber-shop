import { Global, Logger, Module } from '@nestjs/common';
import { LoggerService } from '@common/logger.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MinIoService } from '@common/minio.service';
import { FirebaseService } from '@common/firebase.service';
import { CacheService } from '@common/cache.service';
import { NotificationProcessor } from '@common/processors/notification.processor';
import { BullModule } from '@nestjs/bullmq';
import { QUEUES } from '@common/constants';
import { ScheduleModule } from '@nestjs/schedule';
import { SentryModule } from '@sentry/nestjs/setup';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { getPostgresDbConfig } from '@/database-connection';
import { createKeyv } from '@keyv/redis';
import { Cacheable } from 'cacheable';
import { TwilioService } from '@common/twilio.service';
import { SettingsModule } from '@modules/settings/settings.module';
import { SettingsService } from '@modules/settings/services/settings.service';
import { SettingsEntity } from '@modules/settings/entities/settings.entity';
import { QrcodeService } from '@common/qrcode.service';
import { PdfService } from '@common/pdf.service';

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
            removeOnComplete: true,
            removeOnFail: true,
            backoff: {
              type: 'fixed',
              delay: 2000,
            },
          },
        };
      },
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([SettingsEntity]),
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
    SettingsModule,
  ],
  providers: [
    LoggerService,
    PdfService,
    ConfigService,
    Logger,
    MinIoService,
    FirebaseService,
    CacheService,
    {
      provide: 'CACHE_INSTANCE',
      useFactory: (configService: ConfigService) => {
        const redisHost = configService.get<string>('REDIS_HOST');
        const redisPort = configService.get<string>('REDIS_PORT');

        if (!redisHost || !redisPort) {
          throw new Error(
            'REDIS_HOST or REDIS_PORT is not defined in environment variables.',
          );
        }

        // Construct the Redis URL carefully
        const redisUrl = `redis://${redisHost}:${redisPort}`;

        try {
          const secondary = createKeyv(redisUrl); // Use validated URL.
          return new Cacheable({ secondary, ttl: '1m' });
        } catch (error) {
          console.error(
            `Error initializing Redis connection: ${error.message}`,
          );
          throw error; // Throw error to prevent app from initializing incorrectly
        }
      },
      inject: [ConfigService],
    },
    NotificationProcessor,
    TwilioService,
    SettingsService,
    QrcodeService,
  ],
  exports: [
    LoggerService,
    QrcodeService,
    MinIoService,
    CacheService,
    FirebaseService,
    SettingsService,
    'CACHE_INSTANCE',
    BullModule,
    TwilioService,
    PdfService,
  ],
})
export class CommonModule {}
