import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { BarberEntity } from '@modules/user/entities/barber.entity';
import { DataSource, Repository } from 'typeorm';
import { TimeSlotService } from '@modules/booking/services/timeslot.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { getPostgresTestDbConfig } from '@/database-connection';
import { Roles } from '@common/enums/roles.enum';
import { DaysEnum } from '@common/enums/days.enum';
import { UserEntity } from '@modules/user/entities/user.entity';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { BarberWorkingHoursExclusionEntity } from '@modules/working-hours/entities/barber-working-hours-exclusion.entity';

describe('TimeSlotService (Integration Test)', () => {
  let service: TimeSlotService;
  let dataSource: DataSource;
  let userRepository: Repository<UserEntity>;
  let barberRepository: Repository<BarberEntity>;
  let workingHoursRepository: Repository<WorkingHourEntity>;
  let timeSlotsRepository: Repository<TimeSlotEntity>;
  let workingHoursExclusionRepository: Repository<BarberWorkingHoursExclusionEntity>;

  beforeAll(async () => {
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
        TypeOrmModule.forFeature([TimeSlotEntity, BarberEntity]),
      ],
      providers: [TimeSlotService],
    }).compile();

    service = module.get<TimeSlotService>(TimeSlotService);
    dataSource = module.get<DataSource>(DataSource);

    userRepository = dataSource.getRepository(UserEntity);
    barberRepository = dataSource.getRepository(BarberEntity);
    workingHoursRepository = dataSource.getRepository(WorkingHourEntity);
    timeSlotsRepository = dataSource.getRepository(TimeSlotEntity);
    workingHoursExclusionRepository = dataSource.getRepository(
      BarberWorkingHoursExclusionEntity,
    );
  });

  beforeEach(async () => {
    await dataSource.synchronize(true);
  });

  async function createBarberWithWorkingHours(
    workingHours: WorkingHourEntity[],
    exclusions: BarberWorkingHoursExclusionEntity[] = [],
  ) {
    const password = await bcrypt.hash('password', 10);
    const user = userRepository.create({
      username: 'john doe',
      email: 'johndoe@example.com',
      password,
      phoneNumber: '5000000000',
      countryCode: '+966',
      isActive: true,
      role: Roles.Barber,
    });

    const barber = barberRepository.create({
      rating: 4.5,
      experience_years: 5,
      available: true,
    });
    barber.user = user;
    barber.workingHours = workingHours;
    barber.workingHoursExclusions = exclusions;
    exclusions.forEach((exclusion) => (exclusion.barber = barber));

    await workingHoursRepository.save(workingHours);
    await workingHoursExclusionRepository.save(exclusions);
    await userRepository.save(user);
    await barberRepository.save(barber);
  }

  describe('Time Slot Generation', () => {
    it('should save time slots in the actual database', async () => {
      await createBarberWithWorkingHours([
        workingHoursRepository.create({
          day: DaysEnum.MONDAY,
          startTime: '08:00',
          endTime: '17:00',
        }),
        workingHoursRepository.create({
          day: DaysEnum.TUESDAY,
          startTime: '08:00',
          endTime: '17:00',
        }),
      ]);

      await service.generateTimeSlots();
      const timeSlots = await timeSlotsRepository.find();
      expect(timeSlots).toHaveLength(144);
    });

    it('should save time slots for only days the barber is available at', async () => {
      await createBarberWithWorkingHours(
        [
          workingHoursRepository.create({
            day: DaysEnum.MONDAY,
            startTime: '08:00',
            endTime: '17:00',
            from: '2025-01-01',
            to: '2026-01-01',
          }),
          workingHoursRepository.create({
            day: DaysEnum.TUESDAY,
            startTime: '08:00',
            endTime: '17:00',
            from: '2025-01-01',
            to: '2026-01-01',
          }),
        ],
        [
          workingHoursExclusionRepository.create({
            from: '2025-02-01',
            to: '2025-02-28',
          }),
        ],
      );

      await service.generateTimeSlots();
      const timeSlots = await timeSlotsRepository.find();
      expect(timeSlots).toHaveLength(0);
    });
  });

  afterAll(async () => {
    await dataSource.destroy();
  });
});
