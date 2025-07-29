import { MigrationInterface, QueryRunner } from "typeorm";

export class AddShopIdToUsers1753790700000 implements MigrationInterface {
    name = 'AddShopIdToUsers1753790700000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add shop_id column to users table
        await queryRunner.query(`ALTER TABLE "users" ADD "shop_id" uuid`);
        
        // Add foreign key constraint
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_users_shop_id" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop foreign key constraint
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_users_shop_id"`);
        
        // Drop shop_id column
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "shop_id"`);
    }
}