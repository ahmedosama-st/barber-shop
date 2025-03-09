import { UserEntity } from '@modules/user/entities/user.entity';
import { Column, Entity, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { UUID } from '@common/types/uuid.type';
import { AbstractEntity } from '@common/database/abstract.entity';

@Entity('user_device_tokens')
@Unique(['token', 'user'])
@Unique(['token', 'guestId'])
export class UserDeviceTokenEntity extends AbstractEntity {
  @ManyToOne(() => UserEntity, (user) => user.deviceTokens, { nullable: true })
  @JoinColumn()
  user: UserEntity;

  @Column({ type: 'uuid', nullable: true })
  guestId: UUID;

  @Column({ type: 'varchar' })
  token: string;
}
