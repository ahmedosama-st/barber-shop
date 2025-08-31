import { Expose, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class BarberDashboardSummaryDto {
  @ApiProperty({
    description: 'Total number of appointments',
    example: 1015,
  })
  @Expose()
  totalAppointments: number;

  @ApiProperty({
    description: 'Total number of barbers',
    example: 5,
  })
  @Expose()
  totalBarbers: number;

  @ApiProperty({
    description: 'Number of active barbers',
    example: 4,
  })
  @Expose()
  activeBarbers: number;

  @ApiProperty({
    description: 'Number of barbers on leave',
    example: 1,
  })
  @Expose()
  onLeaveBarbers: number;
}

export class BarberDetailsDto {
  @ApiProperty({
    description: 'Barber name',
    example: 'Mohammed Al-Saad',
  })
  @Expose()
  name: string;

  @ApiProperty({
    description: 'Barber role',
    example: 'Barber',
  })
  @Expose()
  role: string;

  @ApiProperty({
    description: 'Barber status',
    example: 'Active',
  })
  @Expose()
  status: string;

  @ApiProperty({
    description: 'Barber phone number',
    example: '+966509876543',
  })
  @Expose()
  phone: string;

  @ApiProperty({
    description: 'Barber email',
    example: 'mohammed@salon.com',
  })
  @Expose()
  email: string;

  @ApiProperty({
    description: 'Branch where barber works',
    example: 'City Branch - Al Noor',
  })
  @Expose()
  branch: string;

  @ApiProperty({
    description: 'Date when barber joined',
    example: '2023-05-10',
  })
  @Expose()
  joinDate: string;

  @ApiProperty({
    description: 'Barber specialties',
    example: ['Haircut', 'Wash and Style'],
  })
  @Expose()
  specialties: string[];

  @ApiProperty({
    description: 'Barber monthly revenue',
    example: 21600,
  })
  @Expose()
  monthlyRevenue: number;

  @ApiProperty({
    description: 'Number of appointments completed by barber',
    example: 198,
  })
  @Expose()
  appointmentsCount: number;

  @ApiProperty({
    description: 'Barber average rating',
    example: 4.6,
  })
  @Expose()
  rating: number;
}

export class BarbersDashboardResponse {
  @ApiProperty({
    description: 'Dashboard summary statistics',
    type: BarberDashboardSummaryDto,
  })
  @Expose()
  @Type(() => BarberDashboardSummaryDto)
  summary: BarberDashboardSummaryDto;

  @ApiProperty({
    description: 'List of barbers with details',
    type: [BarberDetailsDto],
  })
  @Expose()
  @Type(() => BarberDetailsDto)
  barbers: BarberDetailsDto[];
}
