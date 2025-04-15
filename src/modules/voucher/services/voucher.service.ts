import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { InjectRepository } from '@nestjs/typeorm';
import { VoucherEntity } from '@modules/voucher/entities/voucher.entity';
import { Repository } from 'typeorm';
import { UUID } from '@common/types/uuid.type';
import { VoucherDto } from '@modules/voucher/dtos/voucher.dto';
import { plainToInstance } from 'class-transformer';
import { chain, omit } from 'lodash';
import { OrderEnum } from '@common/enums/order.enum';

@Injectable()
export class VoucherService {
  constructor(
    @InjectRepository(VoucherEntity)
    private readonly voucherRepository: Repository<VoucherEntity>,
  ) {}

  async create(amount: number, userId: UUID): Promise<VoucherDto> {
    const code = await this.generateCode();
    const newVoucher = this.voucherRepository.create({
      code,
      amount,
      status: 'Pending',
      user: { id: userId },
    });

    const entity = await this.voucherRepository.save(newVoucher);

    return plainToInstance(VoucherDto, entity);
  }

  async findByUserId(userId: UUID) {
    const vouchers = await this.voucherRepository.find({
      where: { user: { id: userId } },
      order: {
        createdAt: OrderEnum.DESC,
      },
    });

    return chain(vouchers)
      .groupBy('status')
      .mapValues((group) =>
        group.map((voucher) =>
          plainToInstance(VoucherDto, omit(voucher, 'status')),
        ),
      )
      .value();
  }

  private async generateCode(): Promise<string> {
    const timestamp = Date.now(); // Current timestamp in milliseconds
    const randomPart = Math.random().toString(36).substring(2, 8); // Random alphanumeric string

    // Combine timestamp and random part
    const rawString = `${timestamp}-${randomPart}`;

    // Hash the combined string using SHA-256 and take the first 8 characters
    const voucherCode = crypto
      .createHash('sha256')
      .update(rawString)
      .digest('hex')
      .substring(0, 8)
      .toUpperCase();

    // Check if the code already exists in the database
    const existingVoucher = await this.voucherRepository.findOne({
      where: { code: voucherCode },
    });
    if (existingVoucher) {
      // Extremely rare case: regenerate if collision occurs
      return this.generateCode();
    }

    return voucherCode;
  }
}
