import { Body, Controller, Post } from '@nestjs/common';
import { CreateGuestTokenRequest } from '@modules/auth/requests/create-guest-token.request';
import { Public } from '@/decorators/public.decorator';
import { GuestService } from '@modules/auth/services/guest.service';
import { ApiNoContentResponse } from '@nestjs/swagger';

@Controller('guests')
export class GuestController {
  constructor(private readonly guestService: GuestService) {}

  @Post('/token')
  @Public()
  @ApiNoContentResponse({
    description: 'Stores guest users FCM tokens',
  })
  async createToken(@Body() createGuestTokenRequest: CreateGuestTokenRequest) {
    return this.guestService.createToken(createGuestTokenRequest);
  }
}
