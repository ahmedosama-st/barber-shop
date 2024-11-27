import { IsNotEmpty, IsString, IsOptional, IsNumber, Min } from 'class-validator';

export class CreateShopDto {

    

    @IsNotEmpty()
    @IsString()
    name: string;

    @IsNotEmpty()
    @IsString()
    latitude: string;


    @IsNotEmpty()
    @IsString()
    longitude: string;

    @IsOptional()
    @IsString()
    pictureUrl?: string;

    @IsString()
    rate: string;

    @IsNotEmpty()
    @IsString()
    category: string;


    @IsString()
    description: string;

    services

    @IsString()
    mobileNumber: string;

    @IsString()
    workingHours: string;



}