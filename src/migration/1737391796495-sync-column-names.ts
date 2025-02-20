import { MigrationInterface, QueryRunner } from 'typeorm';

export class SyncColumnNames1737391796495 implements MigrationInterface {
  name = 'SyncColumnNames1737391796495';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches" DROP CONSTRAINT "FK_355a4d00e13009dfac84892505b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_services" DROP CONSTRAINT "FK_f87665e15a1613e9fb4785139c4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_services" DROP CONSTRAINT "FK_d07dc1d7736df0a2eb06ba25fba"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_f87665e15a1613e9fb4785139c"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_d07dc1d7736df0a2eb06ba25fb"`,
    );
    await queryRunner.query(
      `CREATE TABLE "user_favorite_branches" ("user_id" uuid NOT NULL, "branch_id" uuid NOT NULL, CONSTRAINT "PK_36bd3244ae8885cbc16b628a652" PRIMARY KEY ("user_id", "branch_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e6b9b23cf433416f04bb4021f5" ON "user_favorite_branches" ("user_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_fbc46518296ae6d054df2ab3b7" ON "user_favorite_branches" ("branch_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_55a6284353f57e0e8f77685bce" ON "branches_services" ("branch_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9bee93294c28797dc0b8be7939" ON "branches_services" ("service_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD CONSTRAINT "FK_0a87cac70dd42253ed9080d5a20" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_favorite_branches" ADD CONSTRAINT "FK_e6b9b23cf433416f04bb4021f57" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_favorite_branches" ADD CONSTRAINT "FK_fbc46518296ae6d054df2ab3b71" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_services" ADD CONSTRAINT "FK_55a6284353f57e0e8f77685bcee" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_services" ADD CONSTRAINT "FK_9bee93294c28797dc0b8be7939d" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "branches_services" DROP CONSTRAINT "FK_9bee93294c28797dc0b8be7939d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_services" DROP CONSTRAINT "FK_55a6284353f57e0e8f77685bcee"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_favorite_branches" DROP CONSTRAINT "FK_fbc46518296ae6d054df2ab3b71"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_favorite_branches" DROP CONSTRAINT "FK_e6b9b23cf433416f04bb4021f57"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" DROP CONSTRAINT "FK_0a87cac70dd42253ed9080d5a20"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_9bee93294c28797dc0b8be7939"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_55a6284353f57e0e8f77685bce"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_fbc46518296ae6d054df2ab3b7"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_e6b9b23cf433416f04bb4021f5"`,
    );
    await queryRunner.query(`DROP TABLE "user_favorite_branches"`);
    await queryRunner.query(
      `CREATE INDEX "IDX_d07dc1d7736df0a2eb06ba25fb" ON "branches_services" ("service_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f87665e15a1613e9fb4785139c" ON "branches_services" ("branch_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_services" ADD CONSTRAINT "FK_d07dc1d7736df0a2eb06ba25fba" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_services" ADD CONSTRAINT "FK_f87665e15a1613e9fb4785139c4" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" ADD CONSTRAINT "FK_355a4d00e13009dfac84892505b" FOREIGN KEY ("shop_id") REFERENCES "shops"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
