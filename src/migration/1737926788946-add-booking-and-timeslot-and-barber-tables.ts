import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBookingAndTimeslotAndBarberTables1737926788946
  implements MigrationInterface
{
  name = 'AddBookingAndTimeslotAndBarberTables1737926788946';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."time_slots_status_enum" AS ENUM('Available', 'Booked', 'Closed')`,
    );
    await queryRunner.query(
      `CREATE TABLE "time_slots" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "date" date NOT NULL, "start_time" TIME NOT NULL, "end_time" TIME NOT NULL, "status" "public"."time_slots_status_enum" NOT NULL DEFAULT 'Available', "barber_id" uuid, CONSTRAINT "PK_f87c73d8648c3f3f297adba3cb8" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "barber_specializations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "years_of_experience" integer NOT NULL, "barber_id" uuid, "service_id" uuid, CONSTRAINT "PK_0567395a7c63547e0aca8f2389d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "barbers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "experience_years" numeric NOT NULL, "rating" numeric NOT NULL DEFAULT '0', CONSTRAINT "PK_3602c05627856e4cd6d91585d65" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."bookings_status_enum" AS ENUM('Pending', 'Confirmed', 'Cancelled', 'Completed')`,
    );
    await queryRunner.query(
      `CREATE TABLE "bookings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "status" "public"."bookings_status_enum" NOT NULL DEFAULT 'Pending', "total_amount" numeric(10,2) NOT NULL DEFAULT '0', "payment_date" TIMESTAMP, "special_requests" character varying(255), "cancellation_reason" character varying, "is_confirmed" boolean NOT NULL DEFAULT false, "user_id" uuid, "barber_id" uuid, CONSTRAINT "PK_bee6805982cc1e248e94ce94957" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "bookings_time_slots" ("booking_id" uuid NOT NULL, "time_slot_id" uuid NOT NULL, CONSTRAINT "PK_775436bb6ec2afc62244001d0d0" PRIMARY KEY ("booking_id", "time_slot_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_36b8c83c66cc2c7ffe2132cfbe" ON "bookings_time_slots" ("booking_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_df7e9deca5a03bc73233730481" ON "bookings_time_slots" ("time_slot_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "booking_services" ("booking_id" uuid NOT NULL, "service_id" uuid NOT NULL, CONSTRAINT "PK_12f15721492a512bc6165c44426" PRIMARY KEY ("booking_id", "service_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_813fb23d7e327b6d9cff929cce" ON "booking_services" ("booking_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_6e853453a3c24df1beed35c13e" ON "booking_services" ("service_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "time_slots" ADD CONSTRAINT "FK_768b800c48d196a50df91e86e0d" FOREIGN KEY ("barber_id") REFERENCES "barbers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" ADD CONSTRAINT "FK_cb33bf52325d6665ad8eaf09375" FOREIGN KEY ("barber_id") REFERENCES "barbers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" ADD CONSTRAINT "FK_01e51d6ab9d306d6a10644a519f" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD CONSTRAINT "FK_64cd97487c5c42806458ab5520c" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" ADD CONSTRAINT "FK_3a5b48fd0f8e5cfea78d75ea323" FOREIGN KEY ("barber_id") REFERENCES "barbers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings_time_slots" ADD CONSTRAINT "FK_36b8c83c66cc2c7ffe2132cfbe6" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings_time_slots" ADD CONSTRAINT "FK_df7e9deca5a03bc73233730481f" FOREIGN KEY ("time_slot_id") REFERENCES "time_slots"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "booking_services" ADD CONSTRAINT "FK_813fb23d7e327b6d9cff929cce6" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "booking_services" ADD CONSTRAINT "FK_6e853453a3c24df1beed35c13eb" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "booking_services" DROP CONSTRAINT "FK_6e853453a3c24df1beed35c13eb"`,
    );
    await queryRunner.query(
      `ALTER TABLE "booking_services" DROP CONSTRAINT "FK_813fb23d7e327b6d9cff929cce6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings_time_slots" DROP CONSTRAINT "FK_df7e9deca5a03bc73233730481f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings_time_slots" DROP CONSTRAINT "FK_36b8c83c66cc2c7ffe2132cfbe6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" DROP CONSTRAINT "FK_3a5b48fd0f8e5cfea78d75ea323"`,
    );
    await queryRunner.query(
      `ALTER TABLE "bookings" DROP CONSTRAINT "FK_64cd97487c5c42806458ab5520c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" DROP CONSTRAINT "FK_01e51d6ab9d306d6a10644a519f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "barber_specializations" DROP CONSTRAINT "FK_cb33bf52325d6665ad8eaf09375"`,
    );
    await queryRunner.query(
      `ALTER TABLE "time_slots" DROP CONSTRAINT "FK_768b800c48d196a50df91e86e0d"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_6e853453a3c24df1beed35c13e"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_813fb23d7e327b6d9cff929cce"`,
    );
    await queryRunner.query(`DROP TABLE "booking_services"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_df7e9deca5a03bc73233730481"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_36b8c83c66cc2c7ffe2132cfbe"`,
    );
    await queryRunner.query(`DROP TABLE "bookings_time_slots"`);
    await queryRunner.query(`DROP TABLE "bookings"`);
    await queryRunner.query(`DROP TYPE "public"."bookings_status_enum"`);
    await queryRunner.query(`DROP TABLE "barbers"`);
    await queryRunner.query(`DROP TABLE "barber_specializations"`);
    await queryRunner.query(`DROP TABLE "time_slots"`);
    await queryRunner.query(`DROP TYPE "public"."time_slots_status_enum"`);
  }
}
