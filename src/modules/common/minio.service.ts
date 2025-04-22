import { Injectable, Logger } from '@nestjs/common';
import * as Minio from 'minio';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class MinIoService {
  private readonly logger = new Logger(MinIoService.name);
  private readonly minioClient: Minio.Client;

  constructor(private readonly configService: ConfigService) {
    this.minioClient = new Minio.Client({
      endPoint: this.configService.get<string>('MINIO_ENDPOINT'),
      port: parseInt(this.configService.get<string>('MINIO_PORT'), 10),
      useSSL: false,
      accessKey: this.configService.get<string>('MINIO_ACCESS_KEY'),
      secretKey: this.configService.get<string>('MINIO_SECRET_KEY'),
    });

    this.ensureBucketExists();
  }

  async uploadFile(file: Express.Multer.File): Promise<string> {
    console.log('=>(minio.service.ts:25) file', file);
    const bucketName = this.configService.get<string>('MINIO_BUCKET_NAME');
    const objectName = `${uuidv4()}-${file.originalname}`;

    try {
      await this.minioClient.putObject(
        bucketName,
        objectName,
        file.buffer,
        file.size,
        { 'Content-Type': file.mimetype },
      );

      const url = await this.minioClient.presignedGetObject(
        bucketName,
        objectName,
      );
      this.logger.log(`File uploaded successfully: ${url}`);
      return url;
    } catch (error) {
      this.logger.error(`Error uploading file: ${error.message}`);
      throw error;
    }
  }

  private async ensureBucketExists() {
    const bucketName = this.configService.get<string>('MINIO_BUCKET_NAME');
    const exists = await this.minioClient.bucketExists(bucketName);

    if (!exists) {
      this.logger.log(`Creating bucket: ${bucketName}`);
      await this.minioClient.makeBucket(bucketName);
    }
  }
}
