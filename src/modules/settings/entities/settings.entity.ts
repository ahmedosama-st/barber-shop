import { AbstractEntity } from '@common/database/abstract.entity';
import { Column, Entity } from 'typeorm';

@Entity('settings')
export class SettingsEntity extends AbstractEntity {
  @Column({ type: 'jsonb', nullable: false })
  data: Record<string, any>;
}
