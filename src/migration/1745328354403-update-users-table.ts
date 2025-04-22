import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateUsersTable1745328354403 implements MigrationInterface {
    name = 'UpdateUsersTable1745328354403'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`);
        await queryRunner.query(`ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`);
        await queryRunner.query(`ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-04-22T13:25:55.777Z"'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-04-22'`);
        await queryRunner.query(`ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`);
        await queryRunner.query(`ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`);
    }

}
