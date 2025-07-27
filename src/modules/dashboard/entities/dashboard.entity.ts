import { AbstractEntity } from '@common/database/abstract.entity';

import { Entity } from 'typeorm';

@Entity('dashboards')
export class DashboardEntity extends AbstractEntity {}
