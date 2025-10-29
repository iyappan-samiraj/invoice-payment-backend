// tests/setup.ts
import path from 'path';
import { config } from 'dotenv';

// Load the test-specific environment file before any tests run
config({ path: path.resolve(process.cwd(), '.env.test') });
console.log('Test environment variables loaded from .env.test');
// Optional: Log specific variables to verify (be careful not to log passwords in real scenarios)
// console.log('DB_USER:', process.env.DB_USER);
// console.log('DB_NAME:', process.env.DB_NAME);