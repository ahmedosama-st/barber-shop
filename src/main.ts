import './instruments';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as fs from 'fs';
import * as dotenv from 'dotenv';
import { stringify } from 'yaml';
import { rateLimit } from 'express-rate-limit';
import { ms } from '@common/helpers/helper-fns';

const { NODE_ENV } = process.env;

async function bootstrap() {
  dotenv.config();
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
  });

  if (NODE_ENV != 'production') {
    const config = new DocumentBuilder()
      .setTitle('Naima API service API')
      .setDescription('Naima API service API endpoints')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);

    fs.writeFileSync('./naima-swagger-spec.yaml', stringify(document, {}));
    SwaggerModule.setup('api', app, document);
  }
  app.enableCors({
    origin: '*',
  });
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      forbidNonWhitelisted: true,
      whitelist: true,
    }),
  );

  app.use(
    rateLimit({
      windowMs: ms('15m'),
      limit: 20,
    }),
  );

  await app.listen(8080);
}

bootstrap();
