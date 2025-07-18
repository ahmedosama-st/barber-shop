import { MigrationInterface, QueryRunner } from "typeorm";

export class FixBarberSpecializationConstraintOnly1752851500000 implements MigrationInterface {
    name = 'FixBarberSpecializationConstraintOnly1752851500000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Remove the unique constraint on service_id only
        await queryRunner.query(`ALTER TABLE "barber_specializations" DROP CONSTRAINT "UQ_01e51d6ab9d306d6a10644a519f"`);
        
        // Add a proper unique constraint on the combination of barber_id and service_id
        await queryRunner.query(`ALTER TABLE "barber_specializations" ADD CONSTRAINT "UQ_barber_service_specialization" UNIQUE ("barber_id", "service_id")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remove the combined unique constraint
        await queryRunner.query(`ALTER TABLE "barber_specializations" DROP CONSTRAINT "UQ_barber_service_specialization"`);
        
        // Restore the original unique constraint on service_id only
        await queryRunner.query(`ALTER TABLE "barber_specializations" ADD CONSTRAINT "UQ_01e51d6ab9d306d6a10644a519f" UNIQUE ("service_id")`);
    }
}