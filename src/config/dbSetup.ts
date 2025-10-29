import { Pool } from 'pg';
import { createDefaultDbPool, createAppDbPool } from './database';
import fs from 'fs';
import path from 'path';

const DB_NAME = process.env.DB_NAME || 'invoice_payment_db';
const DB_USER = process.env.DB_USER || 'your_user'; // The user that will own the DB

// Function to check if the database exists
async function databaseExists(pool: Pool, dbName: string): Promise<boolean> {
  const query = 'SELECT 1 FROM pg_database WHERE datname = $1';
  const res = await pool.query(query, [dbName]);
  return res.rowCount !== 0;
}

// Function to create the database
async function createDatabase(defaultPool: Pool, dbName: string, ownerUser: string): Promise<void> {
  console.log(`Database ${dbName} does not exist. Creating...`);
  // Note: CREATE DATABASE cannot run inside a transaction, so we use the pool directly.
  // The user executing this needs privileges to create databases.
  const query = `CREATE DATABASE "${dbName}" OWNER "${ownerUser}"`;
  await defaultPool.query(query);
  console.log(`Database ${dbName} created successfully.`);
}

// Function to check if a table exists in the application database
async function tableExists(pool: Pool, tableName: string): Promise<boolean> {
  const query = `
    SELECT EXISTS (
      SELECT FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_name = $1
    );
  `;
  const res = await pool.query(query, [tableName]);
  return res.rows[0].exists; // Returns true if table exists
}

// Function to execute a SQL file against a database pool
async function executeSqlFile(pool: Pool, filePath: string): Promise<void> {
  console.log(`Executing SQL file: ${filePath}`);
  const sql = fs.readFileSync(filePath, 'utf8');
  await pool.query(sql);
  console.log(`SQL file ${filePath} executed successfully.`);
}

// Main setup function
export async function setupDatabase(): Promise<Pool> {
  console.log('Starting database setup...');

  // 1. Connect to default database to check/create the app database
  const defaultPool = createDefaultDbPool();

  try {
    // Check if the application database exists
    const dbExists = await databaseExists(defaultPool, DB_NAME);

    if (!dbExists) {
      // Create the database if it doesn't exist
      await createDatabase(defaultPool, DB_NAME, DB_USER);
    } else {
      console.log(`Database ${DB_NAME} already exists.`);
    }
  } finally {
    // Close the default pool connection
    await defaultPool.end();
  }

  // 2. Connect to the application database to check/create tables
  const appPool = createAppDbPool();

  try {
    // Check if the 'invoices' table exists
    const invoicesTableExists = await tableExists(appPool, 'invoices');
    if (!invoicesTableExists) {
      // Execute the invoice schema SQL file
      const invoiceSchemaPath = path.join(__dirname, '../invoices/infrastructure/database/schemas/invoice_schema.sql');
      await executeSqlFile(appPool, invoiceSchemaPath);
    } else {
      console.log('Table "invoices" already exists.');
    }

    // Check if the 'payments' table exists
    const paymentsTableExists = await tableExists(appPool, 'payments');
    if (!paymentsTableExists) {
      // Execute the payment schema SQL file
      const paymentSchemaPath = path.join(__dirname, '../payments/infrastructure/database/schemas/payment_schema.sql');
      await executeSqlFile(appPool, paymentSchemaPath);
    } else {
      console.log('Table "payments" already exists.');
    }
  } catch (error) {
    console.error('Error during database setup:', error);
    // Close the app pool if an error occurs during setup
    await appPool.end();
    throw error; // Re-throw to prevent the server from starting with a broken DB setup
  }

  console.log('Database setup completed successfully.');
  return appPool; // Return the configured pool for use by the application
}