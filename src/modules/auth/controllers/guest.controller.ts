import { Body, Controller, Post } from '@nestjs/common';
import { CreateGuestTokenRequest } from '@modules/auth/requests/create-guest-token.request';
import { Public } from '@/decorators/public.decorator';
import { GuestService } from '@modules/auth/services/guest.service';

@Controller('guests')
export class GuestController {
  constructor(private readonly guestService: GuestService) {}

  @Post('/token')
  @Public()
  async createToken(@Body() createGuestTokenRequest: CreateGuestTokenRequest) {
    return this.guestService.createToken(createGuestTokenRequest);
  }
}
