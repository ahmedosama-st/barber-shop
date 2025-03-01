import { MigrationInterface, QueryRunner } from 'typeorm';
import { PointsSettingsTypeEnum } from '@modules/points/enums/points-settings-type.enum';

export class AddPointsSettingsReferenceValues1740842139743
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    const rules = [];

    for (let i = 0.0; i <= 5.0; i += 0.1) {
      const referenceValue = parseFloat(i.toFixed(1));
      const pointsEarned = Math.round(i * 10);
      const type = `'${PointsSettingsTypeEnum.Earning}'`; // Ensure it's wrapped in single quotes for SQL
      const pointsPerCurrency = 0;

      rules.push(
        `(${referenceValue}, ${pointsEarned}, ${type}, ${pointsPerCurrency})`,
      );
    }

    const insertQuery = `
      INSERT INTO points_settings (reference_value, points_earned, type, points_per_currency)
      VALUES ${rules.join(', ')}
      ON CONFLICT (reference_value, type) DO NOTHING;
    `;

    await queryRunner.query(insertQuery);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM points_settings WHERE reference_value BETWEEN 0.0 AND 5.0 AND type = '${PointsSettingsTypeEnum.Earning}';`,
    );
  }
}
