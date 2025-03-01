import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateReviewsTableAndUpdateBarberBranchAndShopRating1740237339981
  implements MigrationInterface
{
  name = 'CreateReviewsTableAndUpdateBarberBranchAndShopRating1740237339981';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."reviews_status_enum" AS ENUM('Pending', 'Filled', 'Dismissed')`,
    );
    await queryRunner.query(
      `CREATE TABLE "reviews" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "status" "public"."reviews_status_enum" NOT NULL DEFAULT 'Pending', "barber_rating" numeric NOT NULL DEFAULT '0.0', "barber_comment" text, "branch_rating" numeric NOT NULL DEFAULT '0.0', "branch_comment" text, "user_id" uuid, "barber_id" uuid, "branch_id" uuid, "booking_id" uuid, CONSTRAINT "UQ_2c5773ff995ca1184399289d84c" UNIQUE ("user_id", "booking_id"), CONSTRAINT "REL_bbd6ac6e3e6a8f8c6e0e8692d6" UNIQUE ("booking_id"), CONSTRAINT "PK_231ae565c273ee700b283f15c1d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_728447781a30bc3fcfe5c2f1cd" ON "reviews" ("user_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_48ea780cc82ddd97e87de58269" ON "reviews" ("barber_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_bbd6ac6e3e6a8f8c6e0e8692d6" ON "reviews" ("booking_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_7b06c23cf52ca8aea0dcaf0ee2" ON "reviews" ("status") `,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD "rating" numeric(5,2) NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops" ALTER COLUMN "rate" TYPE numeric(5,2)`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" ALTER COLUMN "rating" TYPE numeric(5,2)`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ADD CONSTRAINT "FK_728447781a30bc3fcfe5c2f1cdf" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ADD CONSTRAINT "FK_48ea780cc82ddd97e87de582697" FOREIGN KEY ("barber_id") REFERENCES "barbers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ADD CONSTRAINT "FK_f75b369d2d9c423c8118f62fdd3" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ADD CONSTRAINT "FK_bbd6ac6e3e6a8f8c6e0e8692d63" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "reviews" DROP CONSTRAINT "FK_bbd6ac6e3e6a8f8c6e0e8692d63"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" DROP CONSTRAINT "FK_f75b369d2d9c423c8118f62fdd3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" DROP CONSTRAINT "FK_48ea780cc82ddd97e87de582697"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" DROP CONSTRAINT "FK_728447781a30bc3fcfe5c2f1cdf"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" ALTER COLUMN "rating" TYPE numeric`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops" ALTER COLUMN "rate" TYPE numeric`,
    );
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "rating"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_7b06c23cf52ca8aea0dcaf0ee2"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_bbd6ac6e3e6a8f8c6e0e8692d6"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_48ea780cc82ddd97e87de58269"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_728447781a30bc3fcfe5c2f1cd"`,
    );
    await queryRunner.query(`DROP TABLE "reviews"`);
    await queryRunner.query(`DROP TYPE "public"."reviews_status_enum"`);
  }
}
