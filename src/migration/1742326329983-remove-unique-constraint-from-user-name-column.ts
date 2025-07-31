import { MigrationInterface, QueryRunner } from 'typeorm';

export class RemoveUniqueConstraintFromUserNameColumn1742326329983
  implements MigrationInterface
{
  name = 'RemoveUniqueConstraintFromUserNameColumn1742326329983';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "shops" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "time_slots" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" DROP CONSTRAINT "FK_cb33bf52325d6665ad8eaf09375"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" DROP CONSTRAINT "FK_01e51d6ab9d306d6a10644a519f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" ALTER COLUMN "barber_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" ALTER COLUMN "service_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" DROP CONSTRAINT "FK_51d5f4523f06d92e18da7d97506"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" DROP CONSTRAINT "FK_14f76b99631256286e03be1f82d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" ALTER COLUMN "user_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" ALTER COLUMN "branch_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT '0.0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "points" DROP CONSTRAINT "FK_33bfb626d2281b6380a70e0d308"`,
    );
    await queryRunner.query(
      `ALTER TABLE "points" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "points" ALTER COLUMN "user_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_device_tokens" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "UQ_fe0bb3f6520ee0469504521e710"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."users_role_enum" RENAME TO "users_role_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."users_role_enum" AS ENUM('Admin', 'Owner', 'Customer', 'Manager', 'Barber')`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "role" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "role" TYPE "public"."users_role_enum" USING "role"::"text"::"public"."users_role_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'Customer'`,
    );
    await queryRunner.query(`DROP TYPE "public"."users_role_enum_old"`);
    await queryRunner.query(
      `ALTER TABLE "bookings" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "services" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" DROP CONSTRAINT "FK_0a87cac70dd42253ed9080d5a20"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ALTER COLUMN "shop_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '"2025-03-18T19:32:11.036Z"'`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" DROP CONSTRAINT "FK_c727fda76a7af7e135d74721a76"`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" DROP CONSTRAINT "FK_b043a9ae9b3fbc2e9c2c95d5317"`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" ALTER COLUMN "user_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" ALTER COLUMN "booking_id" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_settings" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" ADD CONSTRAINT "FK_cb33bf52325d6665ad8eaf09375" FOREIGN KEY ("barber_id") REFERENCES "barbers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" ADD CONSTRAINT "FK_01e51d6ab9d306d6a10644a519f" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" ADD CONSTRAINT "FK_51d5f4523f06d92e18da7d97506" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" ADD CONSTRAINT "FK_14f76b99631256286e03be1f82d" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "points" ADD CONSTRAINT "FK_33bfb626d2281b6380a70e0d308" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD CONSTRAINT "FK_0a87cac70dd42253ed9080d5a20" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" ADD CONSTRAINT "FK_c727fda76a7af7e135d74721a76" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" ADD CONSTRAINT "FK_b043a9ae9b3fbc2e9c2c95d5317" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "points_transactions" DROP CONSTRAINT "FK_b043a9ae9b3fbc2e9c2c95d5317"`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" DROP CONSTRAINT "FK_c727fda76a7af7e135d74721a76"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" DROP CONSTRAINT "FK_0a87cac70dd42253ed9080d5a20"`,
    );
    await queryRunner.query(
      `ALTER TABLE "points" DROP CONSTRAINT "FK_33bfb626d2281b6380a70e0d308"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" DROP CONSTRAINT "FK_14f76b99631256286e03be1f82d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" DROP CONSTRAINT "FK_51d5f4523f06d92e18da7d97506"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" DROP CONSTRAINT "FK_01e51d6ab9d306d6a10644a519f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" DROP CONSTRAINT "FK_cb33bf52325d6665ad8eaf09375"`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_settings" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" ALTER COLUMN "booking_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" ALTER COLUMN "user_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" ADD CONSTRAINT "FK_b043a9ae9b3fbc2e9c2c95d5317" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "points_transactions" ADD CONSTRAINT "FK_c727fda76a7af7e135d74721a76" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "from" SET DEFAULT '2025-03-09'`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ALTER COLUMN "shop_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD CONSTRAINT "FK_0a87cac70dd42253ed9080d5a20" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "branch_working_hours_exclusions" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "services" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."users_role_enum_old" AS ENUM('Admin', 'Owner', 'Customer', 'Manger', 'Barber')`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "role" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "role" TYPE "public"."users_role_enum_old" USING "role"::"text"::"public"."users_role_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'Customer'`,
    );
    await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
    await queryRunner.query(
      `ALTER TYPE "public"."users_role_enum_old" RENAME TO "users_role_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "UQ_fe0bb3f6520ee0469504521e710" UNIQUE ("username")`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_device_tokens" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "points" ALTER COLUMN "user_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "points" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "points" ADD CONSTRAINT "FK_33bfb626d2281b6380a70e0d308" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "branch_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "barber_rating" SET DEFAULT 0.0`,
    );
    await queryRunner.query(
      `ALTER TABLE "reviews" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" ALTER COLUMN "branch_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" ALTER COLUMN "user_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" ADD CONSTRAINT "FK_14f76b99631256286e03be1f82d" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "barbers" ADD CONSTRAINT "FK_51d5f4523f06d92e18da7d97506" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_working_hours_exclusions" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" ALTER COLUMN "service_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" ALTER COLUMN "barber_id" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" ADD CONSTRAINT "FK_01e51d6ab9d306d6a10644a519f" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" ADD CONSTRAINT "FK_cb33bf52325d6665ad8eaf09375" FOREIGN KEY ("barber_id") REFERENCES "barbers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "time_slots" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
  }
}
