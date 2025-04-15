import { Module } from '@nestjs/common';
import { VoucherService } from './services/Voucher.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VoucherEntity } from '@modules/voucher/entities/voucher.entity';

@Module({
  imports: [TypeOrmModule.forFeature([VoucherEntity])],
  providers: [VoucherService],
  exports: [VoucherService],
})
export class VoucherModule {}
