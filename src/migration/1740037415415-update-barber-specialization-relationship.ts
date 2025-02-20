import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateBarberSpecializationRelationship1740037415415
  implements MigrationInterface
{
  name = 'UpdateBarberSpecializationRelationship1740037415415';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" ADD "price_override" numeric`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" DROP CONSTRAINT "FK_01e51d6ab9d306d6a10644a519f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" ADD CONSTRAINT "UQ_01e51d6ab9d306d6a10644a519f" UNIQUE ("service_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" ADD CONSTRAINT "FK_01e51d6ab9d306d6a10644a519f" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" DROP CONSTRAINT "FK_01e51d6ab9d306d6a10644a519f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" DROP CONSTRAINT "UQ_01e51d6ab9d306d6a10644a519f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" ADD CONSTRAINT "FK_01e51d6ab9d306d6a10644a519f" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" DROP COLUMN "price_override"`,
    );
  }
}
