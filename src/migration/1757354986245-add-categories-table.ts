import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCategoriesTable1757354986245 implements MigrationInterface {
    name = 'AddCategoriesTable1757354986245'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shops" RENAME COLUMN "category" TO "category_id"`);
        await queryRunner.query(`CREATE TABLE "categories" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying NOT NULL, "description" character varying, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_24dbc6126a28ff948da33e97d3b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "category_name_UNIQUE" ON "categories" ("name") `);
        await queryRunner.query(`ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`);
        await queryRunner.query(`ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`);
        await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "category_id"`);
        await queryRunner.query(`ALTER TABLE "shops" ADD "category_id" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-09-08T18:09:48.059Z"'`);
        await queryRunner.query(`ALTER TABLE "shops" ADD CONSTRAINT "FK_045cb5bc6b83e5d5f99f4a7966c" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shops" DROP CONSTRAINT "FK_045cb5bc6b83e5d5f99f4a7966c"`);
        await queryRunner.query(`ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-08-09'`);
        await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "category_id"`);
        await queryRunner.query(`ALTER TABLE "shops" ADD "category_id" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`);
        await queryRunner.query(`ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`);
        await queryRunner.query(`DROP INDEX "public"."category_name_UNIQUE"`);
        await queryRunner.query(`DROP TABLE "categories"`);
        await queryRunner.query(`ALTER TABLE "shops" RENAME COLUMN "category_id" TO "category"`);
    }

}
