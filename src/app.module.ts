import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UserController } from './user/user.controller';
import { UserService } from './user/user.service';
import { UserModule } from './user/user.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TwilioService } from './twilio/twilio.service';
import { TwilioModule } from './twilio/twilio.module';
import { RedisModule } from './redis/redis.module';
import { ConfigModule } from '@nestjs/config';
import { ShopModule } from './shop/shop.module';
import { MinIoModule } from './minio/minio.module';


@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), TypeOrmModule.forRoot({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'Mm121212',
    database: process.env.DB_USERNAME,
    entities: [__dirname + '/**/*.entity{.ts,.js}'],
    synchronize: true, // set to false in production
  }), AuthModule, UserModule, TwilioModule, RedisModule, ShopModule, MinIoModule],
  controllers: [AppController, UserController],
  providers: [AppService, UserService, TwilioService],
})
export class AppModule { }
