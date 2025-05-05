import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateAuditIndex1746476888755 implements MigrationInterface {
  name = 'UpdateAuditIndex1746476888755';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "audits" ADD CONSTRAINT "UQ_161755dc02c6ab5b3ddd25de427" UNIQUE ("booking_id", "invoice_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "audits" DROP CONSTRAINT "UQ_161755dc02c6ab5b3ddd25de427"`,
    );
  }
}
