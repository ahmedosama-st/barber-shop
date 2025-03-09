import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserDeviceTokenEntity } from '@modules/user/entities/user-device-token.entity';
import { Repository } from 'typeorm';
import { CreateGuestTokenRequest } from '@modules/auth/requests/create-guest-token.request';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';

@Injectable()
export class GuestService {
  constructor(
    @InjectRepository(UserDeviceTokenEntity)
    private readonly tokenRepository: Repository<UserDeviceTokenEntity>,
  ) {}

  async createToken(createGuestTokenRequest: CreateGuestTokenRequest) {
    let token = await this.tokenRepository.findOne({
      where: { token: createGuestTokenRequest.deviceToken },
    });

    if (token) {
      return;
    }

    token = this.tokenRepository.create({
      token: createGuestTokenRequest.deviceToken,
      guestId: v4() as UUID,
      user: null,
    });

    await this.tokenRepository.save(token);
  }
}
