import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBarberAndBranchWorkingHoursExclusion1738159603841
  implements MigrationInterface
{
  name = 'AddBarberAndBranchWorkingHoursExclusion1738159603841';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "barber_working_hours_exclusions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "from" date NOT NULL, "to" date NOT NULL, "barber_id" uuid, CONSTRAINT "PK_d91b59c751acf80808b2463fa12" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "branch_working_hours_exclusions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "from" date NOT NULL, "to" date NOT NULL, "branch_id" uuid, CONSTRAINT "PK_2927dfc18e1904548a5db79556d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ADD "from" date NOT NULL DEFAULT '"2025-01-29T14:06:44.920Z"'`,
    );
    await queryRunner.query(`ALTER TABLE "working_hours" ADD "to" date`);
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" ADD CONSTRAINT "FK_113367f785f19cdbfba8d76eec6" FOREIGN KEY ("barber_id") REFERENCES "barbers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" ADD CONSTRAINT "FK_241f5d9543a0d5bdcb84c7d155a" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" DROP CONSTRAINT "FK_241f5d9543a0d5bdcb84c7d155a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" DROP CONSTRAINT "FK_113367f785f19cdbfba8d76eec6"`,
    );
    await queryRunner.query(`ALTER TABLE "working_hours" DROP COLUMN "to"`);
    await queryRunner.query(`ALTER TABLE "working_hours" DROP COLUMN "from"`);
    await queryRunner.query(`DROP TABLE "branch_working_hours_exclusions"`);
    await queryRunner.query(`DROP TABLE "barber_working_hours_exclusions"`);
  }
}
