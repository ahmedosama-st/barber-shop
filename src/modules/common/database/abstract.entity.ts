import {
  CreateDateColumn,
  DeleteDateColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { UUID } from '@common/types/uuid.type';

export class AbstractEntity {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: UUID;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at', select: false })
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn({ name: 'updated_at', select: false })
  updatedAt: Date;

  @ApiProperty()
  @DeleteDateColumn({ name: 'deleted_at', default: null, select: false })
  deletedAt?: Date;
}
