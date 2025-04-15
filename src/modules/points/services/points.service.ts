import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { PointsTransactionsEntity } from '@modules/points/entities/points-transactions.entity';
import { EntityManager, Repository } from 'typeorm';
import { ReviewDto } from '@modules/review/dtos/review.dto';
import { PointsSettingsEntity } from '@modules/points/entities/points-settings.entity';
import { PointsSettingsTypeEnum } from '@modules/points/enums/points-settings-type.enum';
import { LoggerService } from '@common/logger.service';
import { PointsTransactionEnum } from '@modules/points/enums/points-transaction.enum';
import { UUID } from '@common/types/uuid.type';
import { ClaimsEntity } from '@modules/points/entities/claims.entity';
import { plainToInstance } from 'class-transformer';
import { ClaimsDto } from '@modules/points/dtos/claims.dto';
import { ClaimStatusEnum } from '@modules/points/enums/claim-status.enum';
import { chain } from 'lodash';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { QUEUES } from '@common/constants';
import { PointsDto } from '@modules/points/dtos/points.dto';
import { OrderEnum } from '@common/enums/order.enum';
import { RolesEnum } from '@common/enums/roles.enum';
import { VoucherService } from '@modules/voucher/services/voucher.service';

@Injectable()
export class PointsService {
  constructor(
    @InjectRepository(PointsEntity)
    private readonly pointsRepository: Repository<PointsEntity>,
    @InjectRepository(PointsTransactionsEntity)
    private readonly pointsTransactionRepository: Repository<PointsTransactionsEntity>,
    @InjectRepository(PointsSettingsEntity)
    private readonly pointsSettingsRepository: Repository<PointsSettingsEntity>,
    @InjectRepository(ClaimsEntity)
    private readonly claimsRepository: Repository<ClaimsEntity>,
    private readonly logger: LoggerService,
    @InjectQueue(QUEUES.notifications)
    private readonly notificationQueue: Queue,
    private readonly voucherService: VoucherService,
  ) {}

  async updatePointsAfterReview(review: ReviewDto) {
    const earningRule = await this.pointsSettingsRepository.findOne({
      where: {
        type: PointsSettingsTypeEnum.Earning,
        referenceValue: review.barber_rating,
      },
    });

    if (!earningRule) {
      this.logger.log(
        `Earning rule not found for rating: ${review.barber_rating}`,
      );
      return;
    }

    const userPoints = await this.pointsRepository.findOneOrFail({
      where: { user: { id: review.user.id } },
    });

    userPoints.points += earningRule.pointsEarned;
    await this.pointsRepository.save(userPoints);

    await this.pointsTransactionRepository.save({
      user: { id: review.user.id },
      pointsChange: earningRule.pointsEarned,
      type: PointsTransactionEnum.Earned,
      description: `Earned ${earningRule.pointsEarned} points for review ${review.id}`,
    });

    this.logger.log(
      `User ${review.user.id} earned ${earningRule.pointsEarned} points`,
    );

    const barberPoints = await this.pointsRepository.findOneOrFail({
      where: { user: { id: review.barber.user.id } },
    });
    barberPoints.points += earningRule.pointsEarned;
    await this.pointsRepository.save(barberPoints);

    await this.pointsTransactionRepository.save({
      user: { id: review.barber.user.id },
      pointsChange: earningRule.pointsEarned,
      type: PointsTransactionEnum.Earned,
      description: `Barber ${review.barber.name} Earned ${earningRule.pointsEarned} points for review ${review.id}`,
    });

    this.logger.log(
      `Barber ${review.barber.user.id} earned ${earningRule.pointsEarned} points`,
    );
  }

  async getUserClaims(userId: UUID) {
    const entities = await this.claimsRepository.find({
      where: { user: { id: userId } },
      order: {
        createdAt: OrderEnum.DESC,
      },
    });

    if (entities.length === 0) {
      throw new NotFoundException('User has no claims');
    }

    const { points } = await this.pointsRepository.findOneOrFail({
      where: { user: { id: userId } },
      select: ['points', 'id'],
    });

    const claims = chain(plainToInstance(ClaimsDto, entities))
      .groupBy('status')
      .value();

    return {
      points,
      claims,
    };
  }

  async redeemPoints(userId: UUID, amount: number) {
    return await this.pointsRepository.manager.transaction(
      async (transactionalEntityManager: EntityManager) => {
        // Step 1: Fetch user's points
        const userPoints = await transactionalEntityManager.findOne(
          PointsEntity,
          {
            where: { user: { id: userId } },
            relations: ['user'],
          },
        );

        if (!userPoints || userPoints.points < amount) {
          throw new BadRequestException('Insufficient points for redemption');
        }

        // Step 2: Deduct points
        userPoints.points -= amount;
        await transactionalEntityManager.save(PointsEntity, userPoints);

        // Step 3: Create claim request
        if (userPoints.user.role === RolesEnum.Customer) {
          const voucher = await this.voucherService.create(amount, userId);

          return { message: `Your voucher code is ${voucher.code}` };
        }

        await transactionalEntityManager.save(ClaimsEntity, {
          user: { id: userId },
          amount,
          requestedOn: new Date(),
        });

        // TODO: Notify the admins (notification system can be triggered outside the transaction)

        return { message: 'Claim request submitted successfully' };
      },
    );
  }

  async approveRedemption(id: UUID) {
    const claim = await this.claimsRepository.findOne({
      where: { id },
      relations: ['user', 'user.deviceTokens'],
    });

    if (!claim) {
      throw new NotFoundException('Redemption request not found');
    }

    if (claim.status !== ClaimStatusEnum.Pending) {
      throw new BadRequestException('Redemption request is not pending');
    }

    claim.status = ClaimStatusEnum.Approved;
    claim.approvedOn = new Date();
    await this.claimsRepository.save(claim);

    try {
      await this.notificationQueue.add('notifyUserAboutRedemption', {
        tokens: claim.user.currentToken,
        notification: {
          title: 'Your redemption request was approved',
          body: `Your redemption request of ${claim.amount} points was approved.`,
        },
      });
    } catch (error) {
      this.logger.error('Failed to notify user about redemption', error);
      throw new BadRequestException('Something went wrong');
    }

    return { message: 'Claim request approved successfully' };
  }

  async rejectRedemption(id: UUID, rejectionReason: string) {
    return await this.claimsRepository.manager.transaction(
      async (transactionalEntityManager: EntityManager) => {
        // Step 1: Find the claim by ID
        const claim = await transactionalEntityManager.findOne(ClaimsEntity, {
          where: { id },
          relations: ['user', 'user.deviceTokens'],
        });

        if (!claim) {
          throw new NotFoundException('Redemption request not found');
        }

        // Step 2: Validate the claim status
        if (claim.status !== ClaimStatusEnum.Pending) {
          throw new BadRequestException('Redemption request is not pending');
        }

        // Step 3: Update the claim record
        claim.status = ClaimStatusEnum.Rejected;
        claim.rejectedOn = new Date();
        claim.rejectionReason = rejectionReason;
        await transactionalEntityManager.save(ClaimsEntity, claim);

        // Step 4: Update the user's points
        const userPoints = await transactionalEntityManager.findOne(
          PointsEntity,
          {
            where: { user: { id: claim.user.id } },
          },
        );

        if (!userPoints) {
          throw new NotFoundException('User points record not found');
        }

        userPoints.points += claim.amount;
        await transactionalEntityManager.save(PointsEntity, userPoints);

        try {
          await this.notificationQueue.add('notifyUserAboutRedemption', {
            tokens: claim.user.currentToken,
            notification: {
              title: 'Your redemption request was rejected',
              body: `Your redemption request of ${claim.amount} points was rejected. Reason: ${rejectionReason}`,
            },
          });
        } catch (error) {
          this.logger.error('Failed to notify user about redemption', error);
          throw new BadRequestException('Something went wrong');
        }

        return { message: 'Claim request rejected successfully' };
      },
    );
  }

  async listClaimsForReview() {
    return plainToInstance(
      PointsDto,
      await this.claimsRepository.find({
        where: { status: ClaimStatusEnum.Pending },
        relations: ['user'],
      }),
    );
  }

  async createUserBonusPoints(
    bookingId: UUID,
    totalAmount: number,
    userId: UUID,
    bonusPercentage: number,
    status: PointsTransactionEnum,
  ) {
    const points = await this.pointsRepository.findOne({
      where: { user: { id: userId } },
    });

    if (!points) {
      throw new NotFoundException('User points not found');
    }

    const pointsChange = totalAmount * bonusPercentage;

    points.points += pointsChange;
    await this.pointsRepository.save(points);

    await this.pointsTransactionRepository.save({
      user: { id: userId },
      booking: { id: bookingId },
      pointsChange,
      type: status,
      description: `Earned ${pointsChange} points for booking ${bookingId}`,
    });
  }
}
