import { DataSource } from 'typeorm';
import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { UserEntity } from '@modules/user/entities/user.entity';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BarberSpecializationEntity } from '@modules/barber/entities/barber-specialization.entity';
import { RolesEnum } from '@common/enums/roles.enum';
import { findOrCreate } from '@/scripts/database';
import { DaysEnum } from '@common/enums/days.enum';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';

/**
 * Creates a test shop or returns an existing one
 */
// export async function createTestShop(
//   dataSource: DataSource,
// ): Promise<ShopEntity> {
//   const shopRepository = dataSource.getRepository(ShopEntity);
//   return findOrCreate<ShopEntity>(
//     shopRepository,
//     { name: 'Test Shop' },
//     {
//       category: 'Barber Shop',
//       description: 'A test shop for e2e tests',
//       company_name: 'Test Company',
//       commercial_registration_number: '123456789',
//       iban: 'SA123456789',
//     },
//   );
// }

/**
 * Creates a test branch or returns an existing one
 */
export async function createTestBranch(
  dataSource: DataSource,
  shop: ShopEntity,
  props?: Partial<BranchEntity>,
): Promise<BranchEntity> {
  const branchRepository = dataSource.getRepository(BranchEntity);
  return findOrCreate<BranchEntity>(
    branchRepository,
    { phoneNumber: '+966500000000' },
    {
      latitude: '24.7136',
      longitude: '46.6753',
      countryCode: 'SA',
      street: 'Test Street',
      city: 'Test City',
      buildingNumber: 123,
      postalCode: 12345,
      commission: 10,
      isActive: true,
      shop,
      ...props,
    },
  );
}

/**
 * Creates a test user with barber role or returns an existing one
 */
export async function createTestBarberUser(
  dataSource: DataSource,
  index = 0,
): Promise<UserEntity> {
  const userRepository = dataSource.getRepository(UserEntity);
  return findOrCreate<UserEntity>(
    userRepository,
    { phoneNumber: `+966500000${index.toString().padStart(3, '0')}` },
    {
      username: `Test Barber ${index}`,
      countryCode: 'SA',
      email: `testbarber${index}@example.com`,
      role: RolesEnum.Barber,
      isActive: true,
    },
  );
}

/**
 * Creates a test service or returns an existing one
 */
export async function createTestService(
  dataSource: DataSource,
  index = 0,
): Promise<ServiceEntity> {
  const serviceRepository = dataSource.getRepository(ServiceEntity);
  return findOrCreate<ServiceEntity>(
    serviceRepository,
    { name: `Test Service ${index}` },
    {
      price: 100,
      averageDuration: 30,
      description: `A test service ${index} for e2e tests`,
    },
  );
}

/**
 * Creates a test barber or returns an existing one
 */
export async function createTestBarber(
  dataSource: DataSource,
  user: UserEntity,
  branch: BranchEntity,
  props?: Partial<BarberEntity>,
): Promise<BarberEntity> {
  const barberRepository = dataSource.getRepository(BarberEntity);

  // First check if a barber with this user already exists
  const existingBarber = await barberRepository.findOne({
    where: { user: { id: user.id } },
    relations: ['user'],
  });

  if (existingBarber) {
    return existingBarber;
  }

  // Create a new barber
  const barber = barberRepository.create({
    user,
    branch,
    experience_years: 5,
    rating: 4.5,
    available: true,
    ...props,
  });

  return barberRepository.save(barber);
}

export async function createWorkingHours(
  dataSource: DataSource,
  days: DaysEnum[],
) {
  const workingHoursRepository = dataSource.getRepository(WorkingHourEntity);

  for (const day of days) {
    const existing = await workingHoursRepository.findOne({
      where: { day },
    });

    if (!existing) {
      const workingHour = workingHoursRepository.create({
        day,
        startTime: '09:00:00',
        endTime: '18:00:00',
        from: new Date(),
      });
      await workingHoursRepository.save(workingHour);
    }
  }
  return workingHoursRepository.find();
}

/**
 * Creates a test barber specialization or returns an existing one
 */
export async function createTestBarberSpecialization(
  dataSource: DataSource,
  barber: BarberEntity,
  service: ServiceEntity,
): Promise<BarberSpecializationEntity> {
  const specializationRepository = dataSource.getRepository(
    BarberSpecializationEntity,
  );

  // Check if this specialization already exists
  const existingSpecialization = await specializationRepository.findOne({
    where: {
      barber: { id: barber.id },
      service: { id: service.id },
    },
    relations: ['barber', 'service'],
  });

  if (existingSpecialization) {
    return existingSpecialization;
  }

  // Create a new specialization
  const specialization = specializationRepository.create({
    barber,
    service,
    yearsOfExperience: 3,
    priceOverride: null,
  });

  return specializationRepository.save(specialization);
}

export async function createTestAdminUser(
  dataSource: DataSource,
): Promise<UserEntity> {
  const userRepository = dataSource.getRepository(UserEntity);
  return findOrCreate<UserEntity>(
    userRepository,
    { phoneNumber: '+966511111111' },
    {
      username: 'Test Admin',
      countryCode: 'SA',
      email: 'test.admin@admin.com',
      role: RolesEnum.Admin,
      isActive: true,
    },
  );
}

/**
 * Creates multiple test barbers with all required related entities
 */
export async function createTestBarbers(
  dataSource: DataSource,
  count = 3,
): Promise<BarberEntity[]> {
  const barbers: BarberEntity[] = [];

  // Create a shop
  // const shop = await createTestShop(dataSource);

  // Create a branch
  // const branch = await createTestBranch(dataSource, shop);

  // Create services
  const services: ServiceEntity[] = [];
  for (let i = 0; i < 3; i++) {
    services.push(await createTestService(dataSource, i));
  }

  // Create barbers with specializations
  for (let i = 0; i < count; i++) {
    // Create a user
    const user = await createTestBarberUser(dataSource, i);

    // Create a barber
    // const barber = await createTestBarber(dataSource, user, branch);
    // barbers.push(barber);

    // Create specializations for this barber
    // for (const service of services) {
    //   await createTestBarberSpecialization(dataSource, barber, service);
    // }
  }

  return barbers;
}
