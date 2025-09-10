import * as dotenv from 'dotenv';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { DataSource, QueryRunner } from 'typeorm';
import { RolesEnum } from '@common/enums/roles.enum';
import { JwtService } from '@nestjs/jwt';
import {
  createTestAdminUser,
  createTestBarber,
  createTestBarbers,
  createTestBarberUser,
  createTestBranch,
  createTestService,
  createTestShop,
  createWorkingHours,
} from '../seeders/barber.seed';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { getPostgresTestDbConfig } from '@/database-connection';
import { BarberModule } from '@modules/barber/barber.module';
import { UserModule } from '@modules/user/user.module';
import { APP_GUARD } from '@nestjs/core';
import { AccessTokenGuard } from '@/guards/accessToken.guard';
import { RoleGuard } from '@/guards/roles.guard';
import { AuthModule } from '@modules/auth/auth.module';
import { DaysEnum } from '@common/enums/days.enum';
import { hydrateSettings } from '@/scripts/hydrate-settings';
import { BarberSpecializationEntity } from '@modules/barber/entities/barber-specialization.entity';
import { cleanDatabase, createDatabaseIfDoesntExist } from '@/scripts/database';

dotenv.config();

describe('BarberController (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let queryRunner: QueryRunner;
  let jwtService: JwtService;
  let testDataSource: DataSource;

  beforeAll(async () => {
    await createDatabaseIfDoesntExist();
    const configService = new ConfigService();
    const testDbConfig = await getPostgresTestDbConfig(configService);
    testDataSource = new DataSource(testDbConfig as any);
    await testDataSource.initialize();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        await ConfigModule.forRoot({ isGlobal: true }),
        BarberModule,
        AuthModule,
        UserModule,
      ],
      providers: [
        {
          provide: APP_GUARD,
          useClass: AccessTokenGuard,
        },
        {
          provide: APP_GUARD,
          useClass: RoleGuard,
        },

        {
          provide: JwtService,
          useValue: new JwtService({
            secret: process.env.JWT_SECRET || 'test-secret',
          }),
        },
      ],
    })
      .overrideProvider(DataSource)
      .useValue(testDataSource)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableShutdownHooks();
    app.useGlobalPipes(new ValidationPipe());

    dataSource = moduleFixture.get<DataSource>(DataSource);
    jwtService = moduleFixture.get<JwtService>(JwtService);

    await app.init();
  });

  afterAll(async function after() {
    // Close the NestJS application
    if (app) {
      await app.close();
    }

    // Close all database connections
    if (dataSource && dataSource.isInitialized) {
      await dataSource.destroy();
    }

    if (testDataSource && testDataSource.isInitialized) {
      await testDataSource.destroy();
    }

    // Wait for connections to close
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Clean the database (truncate all tables) instead of dropping
    try {
      await cleanDatabase();
    } catch (error) {
      console.warn('Could not clean database, trying to drop:', error.message);
    }
  });

  beforeEach(async () => {
    queryRunner = dataSource.createQueryRunner();
    await queryRunner.startTransaction();
  });

  afterEach(async () => {
    await queryRunner.rollbackTransaction();
    await queryRunner.release();
  });

  describe('GET /barbers', () => {
    it('should return all barbers', async () => {
      await createTestBarbers(dataSource, 3);

      const response = await request(app.getHttpServer())
        .get('/api/barbers')
        .set(
          'Authorization',
          `Bearer ${jwtService.sign({ role: RolesEnum.Customer })}`,
        )
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('POST /barbers/create', () => {
    it('should create a new barber when authenticated as admin', async () => {
      const testShop = await createTestShop(dataSource);
      const testBranch = await createTestBranch(dataSource, testShop);
      const testAdmin = await createTestAdminUser(dataSource);
      const adminToken = jwtService.sign({
        id: testAdmin.id,
        role: RolesEnum.Admin,
      });
      const createBarberDto = {
        name: 'Testing user barber',
        email: 'testing_user_barber@barberemail.com',
        password: '123123123',
        phoneNumber: '551986432',
        countryCode: '+966',
        yearsOfExperience: 3,
        branchId: testBranch.id,
        role: RolesEnum.Barber,
      };

      const response = await request(app.getHttpServer())
        .post('/api/barbers/create')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(createBarberDto);

      expect(response.body).toHaveProperty('id');
      expect(response.body.experience_years).toBe(3);
    });

    it('should return 401 when not authenticated', async () => {
      const createBarberDto = {
        name: 'Testing user barber',
        email: 'testing_user_barber@barberemail.com',
        password: '123123123',
        phoneNumber: '551986432',
        countryCode: '+966',
        yearsOfExperience: 3,
        branchId: '62e6005a-9145-4e16-811c-66f515d3da27',
        role: RolesEnum.Barber,
      };

      await request(app.getHttpServer())
        .post('/api/barbers/create')
        .send(createBarberDto)
        .expect(401);
    });
  });

  describe('PATCH /barbers/:barberId', () => {
    it('should update a barber when authenticated as admin', async () => {
      const testUser = await createTestBarberUser(dataSource);
      const testShop = await createTestShop(dataSource);
      const testBranch = await createTestBranch(dataSource, testShop);
      const testBarber = await createTestBarber(
        dataSource,
        testUser,
        testBranch,
      );
      const testAdmin = await createTestAdminUser(dataSource);
      const adminToken = jwtService.sign({
        id: testAdmin.id,
        role: RolesEnum.Admin,
      });

      const updateBarberDto = {
        name: 'Mahmoud Updated',
      };

      const response = await request(app.getHttpServer())
        .patch(`/api/barbers/${testBarber.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateBarberDto)
        .expect(200);

      expect(response.body.name).toBe('Mahmoud Updated');
    });

    it('should return 401 when not authenticated', async () => {
      const testUser = await createTestBarberUser(dataSource);
      const testShop = await createTestShop(dataSource);
      const testBranch = await createTestBranch(dataSource, testShop);
      const testBarber = await createTestBarber(
        dataSource,
        testUser,
        testBranch,
      );

      const updateBarberDto = {
        experience_years: 10,
      };

      await request(app.getHttpServer())
        .patch(`/api/barbers/${testBarber.id}`)
        .send(updateBarberDto)
        .expect(401);
    });
  });

  describe('DELETE /barbers/:barberId', () => {
    it('should delete a barber when authenticated as admin', async () => {
      const testUser = await createTestBarberUser(dataSource);
      const testShop = await createTestShop(dataSource);
      const testBranch = await createTestBranch(dataSource, testShop);
      const testBarber = await createTestBarber(
        dataSource,
        testUser,
        testBranch,
      );
      const testAdmin = await createTestAdminUser(dataSource);
      const adminToken = jwtService.sign({
        id: testAdmin.id,
        role: RolesEnum.Admin,
      });

      const barberIdToDelete = testBarber.id;

      await request(app.getHttpServer())
        .delete(`/api/barbers/${barberIdToDelete}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      await request(app.getHttpServer())
        .get(`/api/barbers/${barberIdToDelete}`)
        .expect(404);
    });

    it('should return 401 when not authenticated', async () => {
      const testUser = await createTestBarberUser(dataSource);
      const testShop = await createTestShop(dataSource);
      const testBranch = await createTestBranch(dataSource, testShop);
      const testBarber = await createTestBarber(
        dataSource,
        testUser,
        testBranch,
      );

      await request(app.getHttpServer())
        .delete(`/api/barbers/${testBarber.id}`)
        .expect(401);
    });
  });

  describe('GET /barbers/:barberId/specialization', () => {
    it('should return barber specializations', async () => {
      const testUser = await createTestBarberUser(dataSource);
      const testShop = await createTestShop(dataSource);
      const testBranch = await createTestBranch(dataSource, testShop);
      const testService = await createTestService(dataSource);
      const testBarber = await createTestBarber(
        dataSource,
        testUser,
        testBranch,
      );
      const testSpecialization = dataSource
        .getRepository(BarberSpecializationEntity)
        .create({
          barber: testBarber,
          service: testService,
          yearsOfExperience: 4,
        });
      await dataSource
        .getRepository(BarberSpecializationEntity)
        .save(testSpecialization);
      const barberToken = jwtService.sign({
        id: testBarber.id,
        role: RolesEnum.Barber,
      });

      const response = await request(app.getHttpServer())
        .get(`/api/barbers/${testBarber.id}/specialization`)
        .set('Authorization', `Bearer ${barberToken}`)
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('service');
      expect(response.body[0]).toHaveProperty('yearsOfExperience');

      await dataSource
        .getRepository(BarberSpecializationEntity)
        .remove(testSpecialization);
    });
  });

  describe('POST /barbers/:barberId/specialization', () => {
    it('should add a specialization to a barber', async () => {
      const testUser = await createTestBarberUser(dataSource);
      const testShop = await createTestShop(dataSource);
      const testBranch = await createTestBranch(dataSource, testShop);
      const testBarber = await createTestBarber(
        dataSource,
        testUser,
        testBranch,
      );
      const testService = await createTestService(dataSource);
      const testAdmin = await createTestAdminUser(dataSource);
      const adminToken = jwtService.sign({
        id: testAdmin.id,
        role: RolesEnum.Admin,
      });

      const updateSpecializationDto = {
        serviceId: testService.id,
        yearsOfExperience: 5,
        operation: 'add',
      };

      const response = await request(app.getHttpServer())
        .post(`/api/barbers/${testBarber.id}/specialization`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateSpecializationDto);
      console.log('🚀 ~  ~ response: ', response.body);

      expect(response.status).toBe(201);

      expect(response.body).toHaveProperty('message');
    });
  });

  describe('GET /barbers/:barberId/working-hours', () => {
    it('should return barber working hours', async () => {
      const testUser = await createTestBarberUser(dataSource);
      const testShop = await createTestShop(dataSource);
      const testBranch = await createTestBranch(dataSource, testShop);
      const testBarber = await createTestBarber(
        dataSource,
        testUser,
        testBranch,
      );
      const barberToken = jwtService.sign({
        id: testBarber.id,
        role: RolesEnum.Barber,
      });

      const response = await request(app.getHttpServer())
        .get(`/api/barbers/${testBarber.id}/working-hours`)
        .set('Authorization', `Bearer ${barberToken}`)
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);
    });
  });

  describe('POST /barbers/:barberId/schedule', () => {
    it('Should return empty barber schedule for barbers with no working hours', async () => {
      const testUser = await createTestBarberUser(dataSource);
      const testShop = await createTestShop(dataSource);
      const testBranch = await createTestBranch(dataSource, testShop);
      const testBarber = await createTestBarber(
        dataSource,
        testUser,
        testBranch,
      );

      const scheduleDto = {
        date: new Date().toISOString().split('T')[0],
        duration: 45,
      };

      const response = await request(app.getHttpServer())
        .post(`/api/barbers/${testBarber.id}/schedule`)
        .send(scheduleDto)
        .expect(201);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBe(0);
    });
    it('Should return empty barber schedule for barbers with working hours but no availability', async () => {
      const testUser = await createTestBarberUser(dataSource);
      const testShop = await createTestShop(dataSource);
      const testBranch = await createTestBranch(dataSource, testShop);
      const testBarber = await createTestBarber(
        dataSource,
        testUser,
        testBranch,
        {
          available: false,
        },
      );

      const scheduleDto = {
        date: new Date().toISOString().split('T')[0],
        duration: 45,
      };

      const response = await request(app.getHttpServer())
        .post(`/api/barbers/${testBarber.id}/schedule`)
        .send(scheduleDto)
        .expect(201);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBe(0);
    });
    it('Should return barber schedule', async () => {
      await hydrateSettings(process.env.POSTGRES_DATABASE_TEST);
      const testUser = await createTestBarberUser(dataSource);
      const testShop = await createTestShop(dataSource);
      const testBranch = await createTestBranch(dataSource, testShop);
      const testWorkingHours = await createWorkingHours(dataSource, [
        ...Object.values(DaysEnum),
      ]);
      const testBarber = await createTestBarber(
        dataSource,
        testUser,
        testBranch,
        {
          workingHours: testWorkingHours,
        },
      );

      const scheduleDto = {
        date: new Date().toISOString().split('T')[0],
        duration: 45,
      };

      const response = await request(app.getHttpServer())
        .post(`/api/barbers/${testBarber.id}/schedule`)
        .send(scheduleDto);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toMatch(/\d{2}:\d{2}/);
    });
  });
});
