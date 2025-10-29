import { Pool } from 'pg';

// Function to create a pool for the default 'postgres' database
export const createDefaultDbPool = (): Pool => {
  return new Pool({
    user: process.env.DB_USER || 'your_user',
    host: process.env.DB_HOST || 'localhost',
    database: 'postgres', // Connect to the default postgres DB
    password: process.env.DB_PASSWORD || 'your_password',
    port: parseInt(process.env.DB_PORT || '5432'),
  });
};

// Function to create a pool for the specific application database
export const createAppDbPool = (): Pool => {
  return new Pool({
    user: process.env.DB_USER || 'your_user',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'invoice_payment_db', // Connect to the app DB
    password: process.env.DB_PASSWORD || 'your_password',
    port: parseInt(process.env.DB_PORT || '5432'),
  });
};