import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateReferralCodeConstraints1750866719000 implements MigrationInterface {
  name = 'UpdateReferralCodeConstraints1750866719000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add unique constraint and length limit to referralCode column
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "referralCode" TYPE varchar(11)`
    );
    
    // Add unique constraint to referralCode
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "UQ_users_referralCode" UNIQUE ("referralCode")`
    );

    // Update the foreign key constraint to add ON DELETE SET NULL
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "FK_users_referred_by_id"`
    );
    
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_users_referred_by_id" FOREIGN KEY ("referred_by_id") REFERENCES "users"("id") ON DELETE SET NULL`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove unique constraint
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "UQ_users_referralCode"`
    );
    
    // Revert column type
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "referralCode" TYPE varchar`
    );

    // Revert foreign key constraint
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_users_referred_by_id"`
    );
    
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_users_referred_by_id" FOREIGN KEY ("referred_by_id") REFERENCES "users"("id")`
    );
  }
}