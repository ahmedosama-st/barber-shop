import {
  BeforeInsert,
  BeforeUpdate,
  CreateDateColumn,
  DeleteDateColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UUID } from '@common/types/uuid.type';
import dayjs from 'dayjs';

export class AbstractEntity {
  @PrimaryGeneratedColumn('uuid')
  id: UUID;

  @CreateDateColumn({ name: 'created_at', select: false })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', select: false, default: null })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', default: null, select: false })
  deletedAt?: Date;

  @BeforeUpdate()
  updatedTimestamps(): void {
    this.updatedAt = dayjs().toDate();
  }

  @BeforeInsert()
  createdTimestamps() {
    this.createdAt = dayjs().toDate();
  }
}
