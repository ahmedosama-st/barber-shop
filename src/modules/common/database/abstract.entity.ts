import {
  BeforeUpdate,
  CreateDateColumn,
  DeleteDateColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UUID } from '@common/types/uuid.type';
import * as moment from 'moment';

export class AbstractEntity {
  @PrimaryGeneratedColumn('uuid')
  id: UUID;

  @CreateDateColumn({ name: 'created_at', select: false })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', select: false, default: null })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', default: null, select: false })
  deletedAt?: Date;

  constructor() {
    this.createdAt = moment().toDate();
  }

  @BeforeUpdate()
  updatedTimestamps(): void {
    this.updatedAt = moment().toDate();
  }
}
