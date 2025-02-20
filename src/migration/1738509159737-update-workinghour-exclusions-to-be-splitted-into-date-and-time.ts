import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateWorkinghourExclusionsToBeSplittedIntoDateAndTime1738509159737
  implements MigrationInterface
{
  name = 'UpdateWorkinghourExclusionsToBeSplittedIntoDateAndTime1738509159737';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" ADD "start_time" TIME`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" ADD "end_time" TIME`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" ADD "start_time" TIME`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" ADD "end_time" TIME`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" DROP COLUMN "from"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" ADD "from" date NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" DROP COLUMN "to"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" ADD "to" date NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" DROP COLUMN "start_time"`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ADD "start_time" TIME`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" DROP COLUMN "end_time"`,
    );
    await queryRunner.query(`ALTER TABLE "working_hours" ADD "end_time" TIME`);
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-02-02T15:12:41.113Z"'`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" DROP COLUMN "from"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" ADD "from" date NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" DROP COLUMN "to"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" ADD "to" date NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" DROP COLUMN "to"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" ADD "to" TIMESTAMP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" DROP COLUMN "from"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" ADD "from" TIMESTAMP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-01-30'`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" DROP COLUMN "end_time"`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ADD "end_time" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" DROP COLUMN "start_time"`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ADD "start_time" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" DROP COLUMN "to"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" ADD "to" TIMESTAMP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" DROP COLUMN "from"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" ADD "from" TIMESTAMP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" DROP COLUMN "end_time"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" DROP COLUMN "start_time"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" DROP COLUMN "end_time"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" DROP COLUMN "start_time"`,
    );
  }
}
