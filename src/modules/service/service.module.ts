import { Module } from '@nestjs/common';
import { ServiceService } from './services/Service.service';
import { ServiceController } from './controllers/Service.controller';

@Module({
	providers: [ServiceService],
	controllers: [ServiceController],
})
export class ServiceModule {}
