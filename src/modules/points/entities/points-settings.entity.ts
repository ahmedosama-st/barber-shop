import { Column, Entity, Unique } from 'typeorm';
import { PointsSettingsTypeEnum } from '@modules/points/enums/points-settings-type.enum';
import { AbstractEntity } from '@common/database/abstract.entity';

@Entity({ name: 'points_settings' })
@Unique(['type', 'referenceValue'])
export class PointsSettingsEntity extends AbstractEntity {
  @Column({ type: 'enum', enum: PointsSettingsTypeEnum })
  type: PointsSettingsTypeEnum;

  @Column({ type: 'decimal', precision: 2, scale: 1 })
  referenceValue: number;

  @Column({ type: 'int' })
  pointsPerCurrency: number;

  @Column({ type: 'int' })
  pointsEarned: number;
}
