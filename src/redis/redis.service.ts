import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService {
  private client: Redis;

  constructor() {
    this.client = new Redis({
      host: 'localhost',
      port: 6379, // Default port
      // other configuration options as needed
    });
  }

  // Set data in Redis with JSON serialization
  async setKeyWithExpire(key: string, value: any, ttl: number): Promise<void> {
    const stringValue = JSON.stringify(value);
    await this.client.set(key, stringValue, 'EX', ttl);
  }

  // Get data from Redis with JSON deserialization
  async getKey(key: string): Promise<any> {
    const data = await this.client.get(key);
    if (data) {
      return JSON.parse(data);
    }
    return null;
  }

  // Optionally, include a method to delete keys if needed
  async deleteKey(key: string): Promise<void> {
    await this.client.del(key);
  }

  // Method to check if a key exists
  async keyExists(key: string): Promise<boolean> {
    const result = await this.client.exists(key);
    return result === 1;
  }
}
