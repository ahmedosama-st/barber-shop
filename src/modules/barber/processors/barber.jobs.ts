import { UUID } from '@common/types/uuid.type';

// Using a const object for job names prevents typos
export const BARBER_JOB_NAMES = {
  SET_AVAILABLE: 'setBarberToAvailable',
  SET_UNAVAILABLE: 'setBarberToUnAvailable',
  DEDUCT_POINTS: 'deductBarberPoints',
};

// Define the shape of the data for each job
export type SetAvailabilityJobPayload = {
  barberId: UUID;
  from: Date;
  to: Date;
};

export type DeductPointsJobPayload = {
  barberId: UUID;
  bookingIds: UUID[];
};
