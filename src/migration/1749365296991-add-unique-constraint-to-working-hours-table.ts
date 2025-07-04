import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUniqueConstraintToWorkingHoursTable1749365296991
  implements MigrationInterface
{
  name = 'AddUniqueConstraintToWorkingHoursTable1749365296991';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "working_hours" ADD CONSTRAINT "UQ_657bd8f4b0a8539ff88d09f8535" UNIQUE ("day", "start_time", "end_time")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "working_hours" DROP CONSTRAINT "UQ_657bd8f4b0a8539ff88d09f8535"`,
    );
  }
}
