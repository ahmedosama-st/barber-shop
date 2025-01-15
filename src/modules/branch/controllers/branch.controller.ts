import { Controller, Get } from '@nestjs/common';

@Controller('shops/:shopId/branches')
export class BranchController {
  @Get()
  async findAll() {}

  async findById() {}

  async create() {}

  async update() {}

  async delete() {}
}
