import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCategoriesTable1757354986245 implements MigrationInterface {
    name = 'AddCategoriesTable1757354986245'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // First, create the categories table
        await queryRunner.query(`CREATE TABLE "categories" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying NOT NULL, "description" character varying, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_24dbc6126a28ff948da33e97d3b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "category_name_UNIQUE" ON "categories" ("name") `);
        
        // Insert a default category for existing shops
        await queryRunner.query(`INSERT INTO "categories" ("name", "description") VALUES ('General', 'Default category for existing shops')`);
        
        // Get the default category ID
        const defaultCategoryResult = await queryRunner.query(`SELECT "id" FROM "categories" WHERE "name" = 'General' LIMIT 1`);
        const defaultCategoryId = defaultCategoryResult[0].id;
        
        // Rename the existing category column to category_id (if it exists)
        const columnExists = await queryRunner.query(`SELECT column_name FROM information_schema.columns WHERE table_name = 'shops' AND column_name = 'category'`);
        if (columnExists.length > 0) {
            await queryRunner.query(`ALTER TABLE "shops" RENAME COLUMN "category" TO "category_id_temp"`);
        }
        
        // Add the new category_id column as nullable first
        await queryRunner.query(`ALTER TABLE "shops" ADD "category_id" uuid`);
        
        // Update all existing shops to use the default category
        await queryRunner.query(`UPDATE "shops" SET "category_id" = '${defaultCategoryId}' WHERE "category_id" IS NULL`);
        
        // Now make the column NOT NULL
        await queryRunner.query(`ALTER TABLE "shops" ALTER COLUMN "category_id" SET NOT NULL`);
        
        // Drop the temporary column if it exists
        const tempColumnExists = await queryRunner.query(`SELECT column_name FROM information_schema.columns WHERE table_name = 'shops' AND column_name = 'category_id_temp'`);
        if (tempColumnExists.length > 0) {
            await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "category_id_temp"`);
        }
        
        // Update other tables
        await queryRunner.query(`ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`);
        await queryRunner.query(`ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`);
        await queryRunner.query(`ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-09-08T18:09:48.059Z"'`);
        
        // Finally, add the foreign key constraint
        await queryRunner.query(`ALTER TABLE "shops" ADD CONSTRAINT "FK_045cb5bc6b83e5d5f99f4a7966c" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remove foreign key constraint
        await queryRunner.query(`ALTER TABLE "shops" DROP CONSTRAINT "FK_045cb5bc6b83e5d5f99f4a7966c"`);
        
        // Revert other table changes
        await queryRunner.query(`ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-09-08T18:09:48.059Z'`);
        await queryRunner.query(`ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`);
        await queryRunner.query(`ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`);
        
        // Drop the category_id column
        await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "category_id"`);
        
        // Add back the original category column as varchar
        await queryRunner.query(`ALTER TABLE "shops" ADD "category" character varying`);
        
        // Drop categories table and its index
        await queryRunner.query(`DROP INDEX "public"."category_name_UNIQUE"`);
        await queryRunner.query(`DROP TABLE "categories"`);
    }

}
