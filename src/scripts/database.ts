// scripts/database.ts
import { Client } from 'pg';
import { Logger } from '@nestjs/common';
import { FindOptionsWhere, ObjectLiteral, Repository } from 'typeorm';

const DATABASE_EXISTS_COUNT = 1;
const DATABASE_NOT_EXISTS_COUNT = 0;

const createDatabaseClient = async () => {
  const client = new Client({
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    host: process.env.POSTGRES_HOST,
    port: parseInt(process.env.POSTGRES_PORT) || 5432,
  });
  await client.connect();
  return client;
};

const checkDatabaseExists = async (client: Client, databaseName: string) => {
  const res = await client.query(
    'SELECT COUNT(*) FROM pg_database WHERE datname = $1',
    [databaseName],
  );
  return parseInt(res.rows[0].count);
};

export const createDatabaseIfDoesntExist = async () => {
  let client: Client | null = null;
  try {
    client = await createDatabaseClient();
    const databaseName = process.env.POSTGRES_DATABASE_TEST;
    const count = await checkDatabaseExists(client, databaseName);

    if (count === DATABASE_NOT_EXISTS_COUNT) {
      Logger.log(
        `Database ${databaseName} does not exist, creating...`,
        'Database',
      );
      await client.query(`CREATE DATABASE ${databaseName}`);
    }
    Logger.log(`Database ${databaseName} is ready`, 'Database');
  } catch (e) {
    Logger.error('Failed to create database:', e);
    throw e;
  } finally {
    if (client) {
      await client.end();
    }
  }
};

export const dropDatabaseIfExists = async () => {
  let client: Client | null = null;
  try {
    client = await createDatabaseClient();
    const databaseName = process.env.POSTGRES_DATABASE_TEST;
    const count = await checkDatabaseExists(client, databaseName);

    if (count === DATABASE_EXISTS_COUNT) {
      Logger.log(`Dropping database ${databaseName}...`, 'Database');

      // Forcefully terminate all connections to the test database
      await client.query(
        `
        SELECT pg_terminate_backend(pg_stat_activity.pid)
        FROM pg_stat_activity
        WHERE pg_stat_activity.datname = $1
        AND pid <> pg_backend_pid();
      `,
        [databaseName],
      );

      // Wait a moment for connections to terminate
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Drop the database
      await client.query(`DROP DATABASE IF EXISTS ${databaseName}`);
      Logger.log(`Database ${databaseName} dropped successfully`, 'Database');
    }
  } catch (e) {
    Logger.error('Failed to drop database:', e);
    throw e;
  } finally {
    if (client) {
      await client.end();
    }
  }
};

export const cleanDatabase = async () => {
  let client: Client | null = null;
  try {
    const databaseName = process.env.POSTGRES_DATABASE_TEST;
    client = new Client({
      user: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      host: process.env.POSTGRES_HOST,
      port: parseInt(process.env.POSTGRES_PORT) || 5432,
      database: databaseName,
    });

    await client.connect();

    // Get all tables in the database
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
    `);

    const tables = tablesResult.rows.map((row) => row.table_name);

    if (tables.length > 0) {
      // Disable triggers and truncate all tables
      await client.query('SET session_replication_role = replica;');

      for (const table of tables) {
        await client.query(`TRUNCATE TABLE "${table}" CASCADE`);
      }

      await client.query('SET session_replication_role = DEFAULT;');
      Logger.log(
        `Cleaned ${tables.length} tables in database ${databaseName}`,
        'Database',
      );
    }
  } catch (e) {
    Logger.error('Failed to clean database:', e);
    throw e;
  } finally {
    if (client) {
      await client.end();
    }
  }
};

export async function findOrCreate<T extends ObjectLiteral>(
  repository: Repository<T>,
  where: FindOptionsWhere<T>,
  defaults: Partial<T> = {},
): Promise<T> {
  const existing = await repository.findOne({ where });

  if (existing) return existing;

  const created = repository.create({ ...where, ...defaults } as T);
  return repository.save(created);
}
