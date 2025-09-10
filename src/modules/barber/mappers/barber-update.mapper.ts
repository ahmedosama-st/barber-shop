import { UpdateBarberRequest } from '../requests/update-barber.request';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BarberEntity } from '../entities/barber.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';

export class BarberUpdateMapper {
  /**
   * Maps UpdateBarberRequest fields to UserEntity partial update object
   */
  static mapToUserUpdates(request: UpdateBarberRequest): Partial<UserEntity> {
    const updates: Partial<UserEntity> = {};

    if (request.name !== undefined) {
      updates.username = request.name;
    }
    if (request.email !== undefined) {
      updates.email = request.email;
    }
    if (request.phoneNumber !== undefined) {
      updates.phoneNumber = request.phoneNumber;
    }
    if (request.countryCode !== undefined) {
      updates.countryCode = request.countryCode;
    }

    return updates;
  }

  /**
   * Maps UpdateBarberRequest fields to BarberEntity partial update object
   */
  static mapToBarberUpdates(
    request: UpdateBarberRequest,
    branch?: BranchEntity,
  ): Partial<BarberEntity> {
    const updates: Partial<BarberEntity> = {};

    if (request.available !== undefined) {
      updates.available = request.available;
    }
    if (request.yearsOfExperience !== undefined) {
      updates.experience_years = request.yearsOfExperience;
    }
    if (branch) {
      updates.branch = branch;
    }

    return updates;
  }

  /**
   * Checks if there are any user-related updates in the request
   */
  static hasUserUpdates(request: UpdateBarberRequest): boolean {
    return (
      request.name !== undefined ||
      request.email !== undefined ||
      request.phoneNumber !== undefined ||
      request.countryCode !== undefined
    );
  }

  /**
   * Checks if there are any barber-related updates in the request
   */
  static hasBarberUpdates(request: UpdateBarberRequest): boolean {
    return (
      request.available !== undefined ||
      request.yearsOfExperience !== undefined ||
      request.branchId !== undefined
    );
  }
}
