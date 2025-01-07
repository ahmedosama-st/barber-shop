import {
  CreateDateColumn,
  DeleteDateColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { UUID } from '@common/types/uuid.type';
import { v4 } from 'uuid';

export class AbstractEntity {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: UUID;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ApiProperty()
  @DeleteDateColumn({ name: 'deleted_at', default: null })
  deletedAt?: Date;

  constructor(partial?: Partial<AbstractEntity>) {
    partial = {
      id: v4() as UUID,
      updatedAt: new Date(),
      createdAt: new Date(),
      ...partial,
    };
    Object.assign(this, partial);
  }
}
