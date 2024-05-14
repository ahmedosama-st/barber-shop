// redis.module.ts
import { Module, Global } from '@nestjs/common';
import Redis from 'ioredis';
import { RedisService } from './redis.service';

@Global()
@Module({
    providers: [
        {
            provide: 'REDIS_CLIENT',
            useFactory: async () => {
                const redis = new Redis({
                    host: 'localhost', // Change to your Redis server IP/hostname
                    port: 6379,        // Default Redis port
                    password: 'your_redis_password', // if you have set a password
                });
                return redis;
            },
        },
        RedisService,
    ],
    exports: ['REDIS_CLIENT', RedisService],
})
export class RedisModule { }
