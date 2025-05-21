import { Injectable } from '@nestjs/common';
import { UUID } from '@common/types/uuid.type';
import { ConfigService } from '@nestjs/config';
import * as Qrcode from 'qrcode';

@Injectable()
export class QrcodeService {
  constructor(private readonly configService: ConfigService) {}
  async generateBranchQrcode(branchId: UUID): Promise<string> {
    const url = `${this.configService.get<string>('MOBILE_APP_URL')}${branchId}`;

    return Qrcode.toDataURL(url);
  }
}
