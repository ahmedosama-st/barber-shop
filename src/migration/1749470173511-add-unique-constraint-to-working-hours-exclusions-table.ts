import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUniqueConstraintToWorkingHoursExclusionsTable1749470173511
  implements MigrationInterface
{
  name = 'AddUniqueConstraintToWorkingHoursExclusionsTable1749470173511';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "working_hour_exclusions" ADD CONSTRAINT "UQ_e4470ea2d1daa1a0112eb7dfb3e" UNIQUE ("entity_id", "entity_type", "from", "to", "start_time", "end_time")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "working_hour_exclusions" DROP CONSTRAINT "UQ_e4470ea2d1daa1a0112eb7dfb3e"`,
    );
  }
}
