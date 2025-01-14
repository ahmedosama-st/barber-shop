import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateEntities1736886318514 implements MigrationInterface {
  name = 'UpdateEntities1736886318514';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "branches" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "startTime" character varying NOT NULL, "endTime" character varying NOT NULL, "latitude" numeric NOT NULL, "longitude" numeric NOT NULL, "shopId" uuid, CONSTRAINT "PK_7f37d3b42defea97f1df0d19535" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "latitude"`);
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "longitude"`);
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "workingHours"`);
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "rate"`);
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "rate" numeric NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops" ALTER COLUMN "mobileNumber" SET NOT NULL`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "service_name_UNIQUE" ON "services" ("name") `,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD CONSTRAINT "FK_355a4d00e13009dfac84892505b" FOREIGN KEY ("shopId") REFERENCES "shops"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches" DROP CONSTRAINT "FK_355a4d00e13009dfac84892505b"`,
    );
    await queryRunner.query(`DROP INDEX "public"."service_name_UNIQUE"`);
    await queryRunner.query(
      `ALTER TABLE "shops" ALTER COLUMN "mobileNumber" DROP NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "rate"`);
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "rate" character varying NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "workingHours" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "longitude" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "latitude" character varying NOT NULL`,
    );
    await queryRunner.query(`DROP TABLE "branches"`);
  }
}
