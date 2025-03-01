import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { PointsTransactionsEntity } from '@modules/points/entities/points-transactions.entity';
import { Repository } from 'typeorm';
import { ReviewDto } from '@modules/review/dtos/review.dto';
import { PointsSettingsEntity } from '@modules/points/entities/points-settings.entity';
import { PointsSettingsTypeEnum } from '@modules/points/enums/points-settings-type.enum';
import { LoggerService } from '@common/logger.service';
import { PointsTransactionEnum } from '@modules/points/enums/points-transaction.enum';

@Injectable()
export class PointsService {
  constructor(
    @InjectRepository(PointsEntity)
    private readonly pointsRepository: Repository<PointsEntity>,
    @InjectRepository(PointsTransactionsEntity)
    private readonly pointsTransactionsEntityRepository: Repository<PointsTransactionsEntity>,
    @InjectRepository(PointsSettingsEntity)
    private readonly pointsSettingsRepository: Repository<PointsSettingsEntity>,
    private readonly logger: LoggerService,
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

    console.log('=>(points.service.ts:40) review', review);

    const userPoints = await this.pointsRepository.findOneOrFail({
      where: { user: { id: review.user.id } },
    });

    userPoints.points += earningRule.pointsEarned;
    await this.pointsRepository.save(userPoints);

    await this.pointsTransactionsEntityRepository.save({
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
    barberPoints.totalEarned += earningRule.pointsEarned;
    await this.pointsRepository.save(barberPoints);

    await this.pointsTransactionsEntityRepository.save({
      user: { id: review.barber.user.id },
      pointsChange: earningRule.pointsEarned,
      type: PointsTransactionEnum.Earned,
      description: `Barber ${review.barber.name} Earned ${earningRule.pointsEarned} points for review ${review.id}`,
    });

    this.logger.log(
      `Barber ${review.barber.user.id} earned ${earningRule.pointsEarned} points`,
    );
  }
}
