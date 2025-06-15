import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePolymorphicWorkingHoursExclusionTable1749468365678
  implements MigrationInterface
{
  name = 'CreatePolymorphicWorkingHoursExclusionTable1749468365678';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "working_hour_exclusions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "entity_id" uuid NOT NULL, "entity_type" character varying NOT NULL, "from" date NOT NULL, "to" date NOT NULL, "start_time" TIME, "end_time" TIME, CONSTRAINT "PK_25c7845d9ddd34ccd598f5fd448" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "working_hour_exclusions"`);
  }
}
