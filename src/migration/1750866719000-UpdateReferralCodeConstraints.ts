import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateReferralCodeConstraints1750866719000
  implements MigrationInterface
{
  name = 'UpdateReferralCodeConstraints1750866719000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // First, handle duplicate referral codes
    const duplicateReferralCodes = await queryRunner.query(
      `SELECT "referralCode", COUNT(*) as count FROM "users" 
       WHERE "referralCode" IS NOT NULL 
       GROUP BY "referralCode" 
       HAVING COUNT(*) > 1`,
    );

    // Fix duplicates by updating all but the first occurrence
    for (const duplicate of duplicateReferralCodes) {
      const usersWithDuplicate = await queryRunner.query(
        `SELECT id FROM "users" WHERE "referralCode" = $1 ORDER BY "created_at" ASC`,
        [duplicate.referralCode],
      );

      // Skip the first user (keep their referral code), update the rest
      for (let i = 1; i < usersWithDuplicate.length; i++) {
        let newReferralCode: string;
        let isUnique = false;

        while (!isUnique) {
          const randomString = Math.random()
            .toString(36)
            .substring(2, 8)
            .toUpperCase();
          newReferralCode = `sure-${randomString}`;

          const existingUsers = await queryRunner.query(
            `SELECT id FROM "users" WHERE "referralCode" = $1`,
            [newReferralCode],
          );

          if (existingUsers.length === 0) {
            isUnique = true;
          }
        }

        await queryRunner.query(
          `UPDATE "users" SET "referralCode" = $1 WHERE id = $2`,
          [newReferralCode, usersWithDuplicate[i].id],
        );
      }
    }

    // Handle referral codes that are too long
    const longReferralCodes = await queryRunner.query(
      `SELECT id, "referralCode" FROM "users" WHERE LENGTH("referralCode") > 11 AND "referralCode" IS NOT NULL`,
    );

    for (const user of longReferralCodes) {
      let newReferralCode: string;
      let isUnique = false;

      while (!isUnique) {
        const randomString = Math.random()
          .toString(36)
          .substring(2, 8)
          .toUpperCase();
        newReferralCode = `sure-${randomString}`;

        const existingUsers = await queryRunner.query(
          `SELECT id FROM "users" WHERE "referralCode" = $1`,
          [newReferralCode],
        );

        if (existingUsers.length === 0) {
          isUnique = true;
        }
      }

      await queryRunner.query(
        `UPDATE "users" SET "referralCode" = $1 WHERE id = $2`,
        [newReferralCode, user.id],
      );
    }

    // Now apply the column type change
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "referralCode" TYPE varchar(11)`,
    );

    // Add unique constraint to referralCode
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "UQ_users_referralCode" UNIQUE ("referralCode")`,
    );

    // Update the foreign key constraint to add ON DELETE SET NULL
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "FK_users_referred_by_id"`,
    );

    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_users_referred_by_id" FOREIGN KEY ("referred_by_id") REFERENCES "users"("id") ON DELETE SET NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remove unique constraint
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "UQ_users_referralCode"`,
    );

    // Revert column type
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "referralCode" TYPE varchar`,
    );

    // Revert foreign key constraint
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "FK_users_referred_by_id"`,
    );

    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "FK_users_referred_by_id" FOREIGN KEY ("referred_by_id") REFERENCES "users"("id")`,
    );
  }
}
