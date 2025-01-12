import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1736722854358 implements MigrationInterface {
  name = 'Migration1736722854358';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches" DROP CONSTRAINT "FK_0a87cac70dd42253ed9080d5a20"`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" DROP CONSTRAINT "FK_caa3d1ea519687585ea0058f98e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" DROP CONSTRAINT "FK_0567041e0b227ee3c44f04d0c9c"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_caa3d1ea519687585ea0058f98"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_0567041e0b227ee3c44f04d0c9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "UQ_17d1817f241f10a3dbafb169fd2"`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "phone_number"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "country_code"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "is_active"`);
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN "reset_token_password"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN "reset_token_expiration_password"`,
    );
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "start_time"`);
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "end_time"`);
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "shop_id"`);
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "picture_url"`);
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "mobile_number"`);
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" DROP CONSTRAINT "PK_4d35bfd6e09a256bbac8330f825"`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" ADD CONSTRAINT "PK_0567041e0b227ee3c44f04d0c9c" PRIMARY KEY ("services_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" DROP COLUMN "shops_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" DROP CONSTRAINT "PK_0567041e0b227ee3c44f04d0c9c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" DROP COLUMN "services_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "phoneNumber" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "UQ_1e3d0240b49c40521aaeb953293" UNIQUE ("phoneNumber")`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "countryCode" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "isActive" boolean NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "resetTokenPassword" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "resetTokenExpirationPassword" TIMESTAMP`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD "startTime" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD "endTime" character varying NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "branches" ADD "shopId" uuid`);
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "pictureUrl" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "mobileNumber" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" ADD "shopsId" uuid NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" ADD CONSTRAINT "PK_3fece6cce7d8df9d817f889a684" PRIMARY KEY ("shopsId")`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" ADD "servicesId" uuid NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" DROP CONSTRAINT "PK_3fece6cce7d8df9d817f889a684"`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" ADD CONSTRAINT "PK_ecbeefcb13bd9d737a8c122c12c" PRIMARY KEY ("shopsId", "servicesId")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_3fece6cce7d8df9d817f889a68" ON "shops_services_services" ("shopsId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_0c227cac7c6a76f6f82a91f5bc" ON "shops_services_services" ("servicesId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD CONSTRAINT "FK_355a4d00e13009dfac84892505b" FOREIGN KEY ("shopId") REFERENCES "shops"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" ADD CONSTRAINT "FK_3fece6cce7d8df9d817f889a684" FOREIGN KEY ("shopsId") REFERENCES "shops"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" ADD CONSTRAINT "FK_0c227cac7c6a76f6f82a91f5bc6" FOREIGN KEY ("servicesId") REFERENCES "services"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" DROP CONSTRAINT "FK_0c227cac7c6a76f6f82a91f5bc6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" DROP CONSTRAINT "FK_3fece6cce7d8df9d817f889a684"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" DROP CONSTRAINT "FK_355a4d00e13009dfac84892505b"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_0c227cac7c6a76f6f82a91f5bc"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_3fece6cce7d8df9d817f889a68"`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" DROP CONSTRAINT "PK_ecbeefcb13bd9d737a8c122c12c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" ADD CONSTRAINT "PK_3fece6cce7d8df9d817f889a684" PRIMARY KEY ("shopsId")`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" DROP COLUMN "servicesId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" DROP CONSTRAINT "PK_3fece6cce7d8df9d817f889a684"`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" DROP COLUMN "shopsId"`,
    );
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "mobileNumber"`);
    await queryRunner.query(`ALTER TABLE "shops" DROP COLUMN "pictureUrl"`);
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "shopId"`);
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "endTime"`);
    await queryRunner.query(`ALTER TABLE "branches" DROP COLUMN "startTime"`);
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN "resetTokenExpirationPassword"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN "resetTokenPassword"`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "isActive"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "countryCode"`);
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "UQ_1e3d0240b49c40521aaeb953293"`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "phoneNumber"`);
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" ADD "services_id" uuid NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" ADD CONSTRAINT "PK_0567041e0b227ee3c44f04d0c9c" PRIMARY KEY ("services_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" ADD "shops_id" uuid NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" DROP CONSTRAINT "PK_0567041e0b227ee3c44f04d0c9c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" ADD CONSTRAINT "PK_4d35bfd6e09a256bbac8330f825" PRIMARY KEY ("shops_id", "services_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "mobile_number" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops" ADD "picture_url" character varying`,
    );
    await queryRunner.query(`ALTER TABLE "branches" ADD "shop_id" uuid`);
    await queryRunner.query(
      `ALTER TABLE "branches" ADD "end_time" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD "start_time" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "reset_token_expiration_password" TIMESTAMP`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "reset_token_password" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "is_active" boolean NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "country_code" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "phone_number" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "UQ_17d1817f241f10a3dbafb169fd2" UNIQUE ("phone_number")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_0567041e0b227ee3c44f04d0c9" ON "shops_services_services" ("services_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_caa3d1ea519687585ea0058f98" ON "shops_services_services" ("shops_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" ADD CONSTRAINT "FK_0567041e0b227ee3c44f04d0c9c" FOREIGN KEY ("services_id") REFERENCES "services"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "shops_services_services" ADD CONSTRAINT "FK_caa3d1ea519687585ea0058f98e" FOREIGN KEY ("shops_id") REFERENCES "shops"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD CONSTRAINT "FK_0a87cac70dd42253ed9080d5a20" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
