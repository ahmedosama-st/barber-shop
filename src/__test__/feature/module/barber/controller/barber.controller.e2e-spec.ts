import * as request from 'supertest';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Repository } from 'typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import {
  getRepositoryToken,
  TypeOrmModule,
  TypeOrmModuleOptions,
} from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { getPostgresTestDbConfig } from '@/database-connection';
import { BarberController } from '@modules/barber/controllers/barber.controller';
import { BarberService } from '@modules/barber/services/barber.service';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { utc } from 'moment';

describe('BarberController (e2e)', () => {
  let app: INestApplication;
  let barberRepository: Repository<BarberEntity>;
  let serviceRepository: Repository<ServiceEntity>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        await ConfigModule.forRoot({ isGlobal: true }),
        TypeOrmModule.forRootAsync({
          useFactory: async (configService: ConfigService) => {
            return (await getPostgresTestDbConfig(
              configService,
            )) as TypeOrmModuleOptions;
          },
          inject: [ConfigService],
        }),
        TypeOrmModule.forFeature([BarberEntity, TimeSlotEntity, ServiceEntity]),
      ],
      controllers: [BarberController],
      providers: [BarberService],
    }).compile();

    app = module.createNestApplication();

    barberRepository = module.get<Repository<BarberEntity>>(
      getRepositoryToken(BarberEntity),
    );

    serviceRepository = module.get<Repository<ServiceEntity>>(
      getRepositoryToken(ServiceEntity),
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('Returns empty schedule if the barber has no active working schedule (Out for vacation)', async () => {
    const barber = await barberRepository.save(
      barberRepository.create({ experience_years: 5, rating: 3.5 }),
    );

    const services = await serviceRepository.save([
      serviceRepository.create({
        name: 'Corte de cabelo',
        price: 500,
        averageDuration: 30,
      }),
      serviceRepository.create({
        name: 'Barba',
        price: 300,
        averageDuration: 30,
      }),
    ]);

    return request(app.getHttpServer())
      .post(`/barbers/${barber.id}/schedule`)
      .send({
        date: utc().format('YYYY-MM-DD'),
        services: services.map((service) => service.id),
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body.length).toEqual(0);
      });
  });
});
