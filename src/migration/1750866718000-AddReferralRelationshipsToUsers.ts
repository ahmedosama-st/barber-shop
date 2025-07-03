import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddReferralRelationshipsToUsers1750866718000 implements MigrationInterface {
  name = 'AddReferralRelationshipsToUsers1750866718000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add referred_by_id column to users table
    await queryRunner.query(
      `ALTER TABLE "users" ADD "referred_by_id" uuid`
    );

    // Add foreign key constraint for referred_by_id
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_users_referred_by_id" FOREIGN KEY ("referred_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key constraint
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_users_referred_by_id"`
    );

    // Drop referred_by_id column
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN "referred_by_id"`
    );
  }
}