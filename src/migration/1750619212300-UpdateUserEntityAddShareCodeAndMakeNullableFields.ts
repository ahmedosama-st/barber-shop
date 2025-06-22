import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateUserEntityAddShareCodeAndMakeNullableFields1750619212300 implements MigrationInterface {
    name = 'UpdateUserEntityAddShareCodeAndMakeNullableFields1750619212300';


    public async up(queryRunner: QueryRunner): Promise<void> {
        // Make email column nullable
        await queryRunner.query(
          `ALTER TABLE "users" ALTER COLUMN "email" DROP NOT NULL`
        );
    
        // Make password column nullable
        await queryRunner.query(
          `ALTER TABLE "users" ALTER COLUMN "password" DROP NOT NULL`
        );
    
        // Add shareCode column
        await queryRunner.query(
          `ALTER TABLE "users" ADD "shareCode" character varying`
        );
      }
    
      public async down(queryRunner: QueryRunner): Promise<void> {
        // Remove shareCode column
        await queryRunner.query(
          `ALTER TABLE "users" DROP COLUMN "shareCode"`
        );
    
        // Make password column not nullable (you might want to set a default value first)
        await queryRunner.query(
          `ALTER TABLE "users" ALTER COLUMN "password" SET NOT NULL`
        );
    
        // Make email column not nullable (you might want to set a default value first)
        await queryRunner.query(
          `ALTER TABLE "users" ALTER COLUMN "email" SET NOT NULL`
        );
      }

}
