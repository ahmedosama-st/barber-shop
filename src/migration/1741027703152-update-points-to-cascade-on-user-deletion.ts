import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdatePointsToCascadeOnUserDeletion1741027703152
  implements MigrationInterface
{
  name = 'UpdatePointsToCascadeOnUserDeletion1741027703152';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "points" DROP CONSTRAINT "FK_33bfb626d2281b6380a70e0d308"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-03-03T18:48:24.364Z"'`,
    );
    await queryRunner.query(
      `ALTER TABLE "points" ADD CONSTRAINT "FK_33bfb626d2281b6380a70e0d308" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "points" DROP CONSTRAINT "FK_33bfb626d2281b6380a70e0d308"`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-03-03'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "points" ADD CONSTRAINT "FK_33bfb626d2281b6380a70e0d308" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
