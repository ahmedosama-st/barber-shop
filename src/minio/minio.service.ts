import { ConflictException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';


@Injectable()
export class MinIoService {
    private minioClient: Minio.Client;

    constructor(private readonly configService: ConfigService) {
        
        this.minioClient = new Minio.Client({

            endPoint: this.configService.get<string>('MINIO_ENDPOINT'),
            port: parseInt(this.configService.get<string>('MINIO_PORT')),
            useSSL: false,
            accessKey: this.configService.get<string>('MINIO_ACCESS_KEY'),
            secretKey: this.configService.get<string>('MINIO_SECRET_KEY'),
        });
    }



    async uploadFile(bucketName: string, file: Express.Multer.File, subFolder?: string): Promise<string> {

       await this.ensureBucketExists(bucketName);
       console.log('bucketName', bucketName);
       
        const fileName = subFolder ? `${subFolder}/${file.originalname}` : file.originalname;
        const metaData = {
            'Content-Type': file.mimetype,
        };

        await this.minioClient.putObject(
            bucketName,
            fileName,
            file.buffer,
            file.buffer.length, // This is where you specify the size, if known
            { 'Content-Type': file.mimetype } // Correct placement of metadata
        ); return `http://${this.configService.get<string>('MINIO_ENDPOINT')}:${this.configService.get<string>('MINIO_PORT')}/${bucketName}/${fileName}`;
    }



    async ensureBucketExists(bucketName: string) {
        
        try{
            const exists = await this.minioClient.bucketExists(bucketName);

        }catch{
            throw new ConflictException('Bucket does not exist');
        }
        
     
    }
}
