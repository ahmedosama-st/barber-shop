import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateWorkinghourExclusionsToBeDatetime1738250243014
  implements MigrationInterface
{
  name = 'UpdateWorkinghourExclusionsToBeDatetime1738250243014';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" DROP COLUMN "from"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" ADD "from" TIMESTAMP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" DROP COLUMN "to"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" ADD "to" TIMESTAMP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" DROP COLUMN "from"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" ADD "from" TIMESTAMP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" DROP COLUMN "to"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" ADD "to" TIMESTAMP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-01-30T15:17:24.246Z"'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-01-29'`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" DROP COLUMN "to"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" ADD "to" date NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" DROP COLUMN "from"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" ADD "from" date NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" DROP COLUMN "to"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" ADD "to" date NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" DROP COLUMN "from"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" ADD "from" date NOT NULL`,
    );
  }
}
