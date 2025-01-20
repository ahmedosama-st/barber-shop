import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameColumnsToSnakeCase1737188549210
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Users
    await queryRunner.query(
      `ALTER TABLE "users" RENAME COLUMN "phoneNumber" TO "phone_number"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" RENAME COLUMN "resetTokenPassword" TO "reset_token_password"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" RENAME COLUMN "resetTokenExpirationPassword" TO "reset_token_expiration_password"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" RENAME "isActive" to "is_active"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" RENAME "countryCode" to "country_code"`,
    );

    // WorkingHours
    await queryRunner.query(
      `ALTER TABLE "working_hours" RENAME COLUMN "startTime" TO "start_time"`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" RENAME COLUMN "endTime" TO "end_time"`,
    );

    // Services
    await queryRunner.query(
      `ALTER TABLE "services" RENAME COLUMN "averageDuration" TO "average_duration"`,
    );

    // Branches
    // ['thumbnailUrl', 'shopId', 'countryCode', 'phoneNumber']
    await queryRunner.query(
      `ALTER TABLE "branches" RENAME COLUMN "thumbnailUrl" TO "thumbnail_url"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" RENAME COLUMN "shopId" TO "shop_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" RENAME COLUMN "countryCode" TO "country_code"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" RENAME COLUMN "phoneNumber" TO "phone_number"`,
    );

    // Branch services
    await queryRunner.query(
      `ALTER TABLE "branches_services" RENAME COLUMN "branchesId" TO "branch_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_services" RENAME COLUMN "servicesId" TO "service_id"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Users
    await queryRunner.query(
      `ALTER TABLE "users" RENAME COLUMN "phone_number" TO "phoneNumber"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" RENAME COLUMN "reset_token_password" TO "resetTokenPassword"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" RENAME COLUMN "reset_token_expiration_password" TO "resetTokenExpirationPassword"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" RENAME "is_active" to "isActive"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" RENAME "countryCode" to "countryCode"`,
    );

    // WorkingHours
    await queryRunner.query(
      `ALTER TABLE "working_hours" RENAME COLUMN "start_time" TO "startTime"`,
    );
    await queryRunner.query(
      `ALTER TABLE "working_hours" RENAME COLUMN "end_time" TO "endTime"`,
    );

    // Services
    await queryRunner.query(
      `ALTER TABLE "working_hours" RENAME COLUMN "average_duration" TO "averageDuration"`,
    );

    // Branches
    // ['thumbnailUrl', 'shopId', 'countryCode', 'phoneNumber']
    await queryRunner.query(
      `ALTER TABLE "branches" RENAME COLUMN "thumbnail_url" TO "thumbnailUrl"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" RENAME COLUMN "shop_id" TO "shopId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" RENAME COLUMN "country_code" TO "countryCode"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches" RENAME COLUMN "phone_number" TO "phoneNumber"`,
    );

    // Branch services
    await queryRunner.query(
      `ALTER TABLE "branches_services" RENAME COLUMN "branch_id" TO "branchesId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "branches_services" RENAME COLUMN "service_id" TO "servicesId"`,
    );
  }
}
