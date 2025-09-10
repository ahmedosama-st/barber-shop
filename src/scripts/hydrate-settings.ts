import { Client } from 'pg';
import { Logger } from '@nestjs/common';
import { SettingsDto } from '@modules/settings/dtos/settings.dto';

const createDatabaseClient = async (database: string) => {
  const client = new Client({
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    host: process.env.POSTGRES_HOST,
    database,
  });
  await client.connect();
  return client;
};

export async function hydrateSettings(database: string): Promise<void> {
  let client: Client | null = null;
  try {
    client = await createDatabaseClient(database);
    const existingSettings = await client.query(
      'SELECT * FROM settings WHERE deleted_at IS NULL',
    );

    if (existingSettings.rows.length > 0) {
      Logger.verbose(
        'Settings already exist in the database. Skipping hydration.',
      );
      return;
    }

    const defaultSettings: SettingsDto = {
      bookingDivider: 15,
      radiusThresholdInKM: 400,
      barberBonusPercentage: {
        one: 0.1,
        two: 0.2,
        three: 0.3,
        four: 0.4,
        five: 0.5,
      },
      managerBonusPercentage: {
        one: 0.1,
        two: 0.2,
        three: 0.3,
        four: 0.4,
        five: 0.5,
      },
      customerBonusPercentage: 0.5,
      bookingDaysPenaltyThreshold: 1,
      pointsToMoneyConversionRate: 0.01,
      bookingCancellationPointsDeduction: 100,
      myFatoorahFee: 1,
      transferFee: 0.2,
    };

    // Insert the default settings
    await client.query(`INSERT INTO settings (data) VALUES ($1)`, [
      JSON.stringify(defaultSettings),
    ]);

    Logger.verbose('Default settings successfully hydrated into the database.');
  } catch (error) {
    Logger.error('Failed to hydrate default settings:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.end();
    }
  }
}
