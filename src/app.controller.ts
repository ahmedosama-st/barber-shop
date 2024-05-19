import { Controller, Get, Injectable } from '@nestjs/common';
import { AppService } from './app.service';
import { ConfigService } from '@nestjs/config';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService,private configService: ConfigService) {

    console.log(process.env.DB_USERNAME);
    const dbUser = this.configService.get<string>('DB_USERNAME');
    console.log('dbUser', dbUser);
    

    
  }

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
