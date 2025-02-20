import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBarberWorkingHours1738002232778 implements MigrationInterface {
  name = 'AddBarberWorkingHours1738002232778';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "barbers_working_hours" ("barber_id" uuid NOT NULL, "working_hour_id" uuid NOT NULL, CONSTRAINT "PK_7d07e804d2baa83bc3b314c5e32" PRIMARY KEY ("barber_id", "working_hour_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_597377dcbedf0145f02be8936d" ON "barbers_working_hours" ("barber_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_8e8ba41d9c82b5aa2135074992" ON "barbers_working_hours" ("working_hour_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" ADD "available" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(`ALTER TABLE "barbers" ADD "user_id" uuid`);
    await queryRunner.query(
      `ALTER TABLE "barbers" ADD CONSTRAINT "UQ_51d5f4523f06d92e18da7d97506" UNIQUE ("user_id")`,
    );
    await queryRunner.query(`ALTER TABLE "bookings" ADD "branch_id" uuid`);
    await queryRunner.query(`ALTER TABLE "bookings" ADD "shop_id" uuid`);
    await queryRunner.query(
      `ALTER TABLE "barbers" ADD CONSTRAINT "FK_51d5f4523f06d92e18da7d97506" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD CONSTRAINT "FK_2fd4b38fce271ea8c4df10b411b" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD CONSTRAINT "FK_a9fb0aebe968ad3adf92f90aa23" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers_working_hours" ADD CONSTRAINT "FK_597377dcbedf0145f02be8936d3" FOREIGN KEY ("barber_id") REFERENCES "barbers"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers_working_hours" ADD CONSTRAINT "FK_8e8ba41d9c82b5aa21350749926" FOREIGN KEY ("working_hour_id") REFERENCES "working_hours"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "barbers_working_hours" DROP CONSTRAINT "FK_8e8ba41d9c82b5aa21350749926"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers_working_hours" DROP CONSTRAINT "FK_597377dcbedf0145f02be8936d3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" DROP CONSTRAINT "FK_a9fb0aebe968ad3adf92f90aa23"`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" DROP CONSTRAINT "FK_2fd4b38fce271ea8c4df10b411b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" DROP CONSTRAINT "FK_51d5f4523f06d92e18da7d97506"`,
    );
    await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "shop_id"`);
    await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "branch_id"`);
    await queryRunner.query(
      `ALTER TABLE "barbers" DROP CONSTRAINT "UQ_51d5f4523f06d92e18da7d97506"`,
    );
    await queryRunner.query(`ALTER TABLE "barbers" DROP COLUMN "user_id"`);
    await queryRunner.query(`ALTER TABLE "barbers" DROP COLUMN "available"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_8e8ba41d9c82b5aa2135074992"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_597377dcbedf0145f02be8936d"`,
    );
    await queryRunner.query(`DROP TABLE "barbers_working_hours"`);
  }
}
