import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1736612531696 implements MigrationInterface {
    name = 'Init1736612531696'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "services" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying NOT NULL, "price" numeric NOT NULL, CONSTRAINT "PK_ba2d347a3168a296416c6c5ccb2" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "shops" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying NOT NULL, "latitude" character varying NOT NULL, "longitude" character varying NOT NULL, "pictureUrl" character varying, "rate" character varying NOT NULL DEFAULT '0', "category" character varying NOT NULL, "description" character varying NOT NULL, "mobileNumber" character varying, "workingHours" character varying, CONSTRAINT "PK_3c6aaa6607d287de99815e60b96" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "shop_name_UNIQUE" ON "shops" ("name") `);
        await queryRunner.query(`CREATE TYPE "public"."users_role_enum" AS ENUM('Admin', 'Owner', 'Customer', 'Manger', 'Barber')`);
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "email" character varying NOT NULL, "username" character varying, "password" character varying NOT NULL, "phoneNumber" character varying NOT NULL, "countryCode" character varying NOT NULL, "isActive" boolean NOT NULL, "role" "public"."users_role_enum" NOT NULL DEFAULT 'Customer', "resetTokenPassword" character varying, "resetTokenExpirationPassword" TIMESTAMP, CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "UQ_fe0bb3f6520ee0469504521e710" UNIQUE ("username"), CONSTRAINT "UQ_1e3d0240b49c40521aaeb953293" UNIQUE ("phoneNumber"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "shops_services_services" ("shopsId" uuid NOT NULL, "servicesId" uuid NOT NULL, CONSTRAINT "PK_ecbeefcb13bd9d737a8c122c12c" PRIMARY KEY ("shopsId", "servicesId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_3fece6cce7d8df9d817f889a68" ON "shops_services_services" ("shopsId") `);
        await queryRunner.query(`CREATE INDEX "IDX_0c227cac7c6a76f6f82a91f5bc" ON "shops_services_services" ("servicesId") `);
        await queryRunner.query(`ALTER TABLE "shops_services_services" ADD CONSTRAINT "FK_3fece6cce7d8df9d817f889a684" FOREIGN KEY ("shopsId") REFERENCES "shops"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "shops_services_services" ADD CONSTRAINT "FK_0c227cac7c6a76f6f82a91f5bc6" FOREIGN KEY ("servicesId") REFERENCES "services"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "shops_services_services" DROP CONSTRAINT "FK_0c227cac7c6a76f6f82a91f5bc6"`);
        await queryRunner.query(`ALTER TABLE "shops_services_services" DROP CONSTRAINT "FK_3fece6cce7d8df9d817f889a684"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_0c227cac7c6a76f6f82a91f5bc"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_3fece6cce7d8df9d817f889a68"`);
        await queryRunner.query(`DROP TABLE "shops_services_services"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
        await queryRunner.query(`DROP INDEX "public"."shop_name_UNIQUE"`);
        await queryRunner.query(`DROP TABLE "shops"`);
        await queryRunner.query(`DROP TABLE "services"`);
    }

}
