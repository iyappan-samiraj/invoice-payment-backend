import 'dotenv/config'; // Load environment variables first
import { createServer } from './interfaces/api/server';
import { setupDatabase } from './config/dbSetup'; // Import the setup function

const startServer = async () => {
  try {
    console.log('aaaa')
    // Call the setup function which returns the configured pool
    const dbPool = await setupDatabase();

    const app = createServer(dbPool); // Pass the pool to the server

    const PORT = process.env.PORT || 3001;
    app.listen(PORT, () => {
      console.log(`Invoice-Payment Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server due to database setup error:", error);
    process.exit(1); // Exit the process if setup fails
  }
};

startServer().catch(error => {
  console.error("Unexpected error during startup:", error);
  process.exit(1);
});