import { Module } from '@nestjs/common';
import { TwilioService } from './twilio.service';

@Module({
    providers: [TwilioService],
    exports: [TwilioService],  // Export the service if it needs to be used outside this module


})
export class TwilioModule {}
