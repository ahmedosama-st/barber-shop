import { Client } from 'pg';
import { Logger } from '@nestjs/common';

const createDatabaseClient = async () => {
  const client = new Client({
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    host: process.env.POSTGRES_HOST,
    database: process.env.POSTGRES_DATABASE,
  });
  await client.connect();
  return client;
};

export async function hydrateSettings(): Promise<void> {
  let client: Client | null = null;
  try {
    client = await createDatabaseClient();
    const existingSettings = await client.query(
      'SELECT * FROM settings WHERE deleted_at IS NULL',
    );

    if (existingSettings.rows.length > 0) {
      Logger.verbose(
        'Settings already exist in the database. Skipping hydration.',
      );
      return;
    }

    const defaultSettings = {
      slotDuration: 15,
      slotTolerance: 5,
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
    };

    // Insert the default settings
    await client.query(`INSERT INTO settings (data) VALUES ($1)`, [
      JSON.stringify(defaultSettings),
    ]);

    Logger.verbose('Default settings successfully hydrated into the database.');
  } catch (error) {
    Logger.error('Failed to hydrate default settings:', error);
    process.exit(1);
  }
}
