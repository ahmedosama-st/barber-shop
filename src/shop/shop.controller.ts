import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UsePipes, ValidationPipe } from '@nestjs/common';
import { CreateShopDto } from './dto/createShop.dto';
import { ShopService } from './shop.service';
import { ShopEntity } from './entity/shop.entity';
import { UpdateShopDto } from './dto/updateShop.dto';
import { ParamDto } from './dto/param.dto';



@Controller('shop')
// @UsePipes(ValidationPipe)
export class ShopController {

    constructor(private ShopService: ShopService) { }


    @Post()
    async create(@Body() _createShopDto: CreateShopDto): Promise<ShopEntity> {
        return this.ShopService.createShop(_createShopDto);
    }


    @Get()
    async findAll(): Promise<ShopEntity[]> {
        return this.ShopService.findAllShops();
    }


    @Patch(':id')
    async update(@Param('id') id: string, @Body() _updateShopDto: UpdateShopDto): Promise<ShopEntity> {
        return this.ShopService.updateShop(id, _updateShopDto);
    }


    @Delete(':id')
    async delete(@Param() _params: ParamDto): Promise<void> {
        return this.ShopService.deleteShop(_params);
    }
}
