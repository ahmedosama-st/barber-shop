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
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import tz from 'dayjs/plugin/timezone';
import isBetween from 'dayjs/plugin/isBetween';
import { KSA_TIMEZONE } from '@common/constants';
import duration from 'dayjs/plugin/duration';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { hydrateSettings } from '@/scripts/hydrate-settings';

dayjs.extend(duration);
dayjs.extend(isBetween);
dayjs.extend(isSameOrBefore);
dayjs.extend(customParseFormat);
dayjs.extend(isSameOrAfter);
dayjs.extend(utc);
dayjs.extend(tz);

dayjs.tz.setDefault(KSA_TIMEZONE);

const { NODE_ENV } = process.env;

async function bootstrap() {
  dotenv.config();
  await hydrateSettings();
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
  });

  const config = new DocumentBuilder()
    .setTitle('Naima API service API')
    .setDescription('Naima API service API endpoints')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  if (NODE_ENV != 'production') {
    fs.writeFileSync('./naima-swagger-spec.yaml', stringify(document, {}));
  }

  SwaggerModule.setup('api', app, document);

  app.enableCors({
    origin: '*',
  });
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      forbidNonWhitelisted: true,
      whitelist: true,
      skipMissingProperties: false,
      skipNullProperties: true,
      skipUndefinedProperties: true,
    }),
  );

  app.use(
    rateLimit({
      windowMs: ms('10m'),
      limit: 200,
    }),
  );

  await app.listen(80);
  console.log(`Application is running on: http://localhost:${80}`);
}

bootstrap();
