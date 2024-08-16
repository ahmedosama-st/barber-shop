import { Controller, Param, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MinIoService } from './minio.service';

@Controller('minIo')
export class MinIoController {

    constructor(private readonly _minIoService: MinIoService) {}

    @Post('upload/:bucketName')
    @UseInterceptors(FileInterceptor('file'))
    async uploadFile(@Param('bucketName') bucketName: string, @UploadedFile() file: Express.Multer.File) {
        const fileUrl = await this._minIoService.uploadFile(bucketName, file);
        return { url: fileUrl };
    }
 }
