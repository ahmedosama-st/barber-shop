import { IsOptional, IsString, IsNumber, Min } from 'class-validator';

export class UpdateShopDto {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsString()
    location?: string;

    @IsOptional()
    @IsString()
    pictureUrl?: string;

    @IsOptional()
    rate?: string;

    @IsOptional()
    @IsString()
    category?: string;
}