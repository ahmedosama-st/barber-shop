import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserDeviceTokensTable1741444063897
  implements MigrationInterface
{
  name = 'AddUserDeviceTokensTable1741444063897';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "user_device_tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "guest_id" uuid, "token" character varying NOT NULL, "user_id" uuid, CONSTRAINT "PK_089ca63b045947b89c77b06a79d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "device_token"`);
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-03-08T14:27:45.054Z"'`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_device_tokens" ADD CONSTRAINT "FK_0fdbbe2123d6d62dfa270ea8947" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user_device_tokens" DROP CONSTRAINT "FK_0fdbbe2123d6d62dfa270ea8947"`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-03-06'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "device_token" character varying`,
    );
    await queryRunner.query(`DROP TABLE "user_device_tokens"`);
  }
}
