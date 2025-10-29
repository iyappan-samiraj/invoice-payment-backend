import request from 'supertest';
import { Pool } from 'pg';
import { setupDatabase } from '../../src/config/dbSetup'; // Import your DB setup function
import { createServer } from '../../src/interfaces/api/server'; // Import your server creation function
import { InvoiceId } from '../../src/invoices/domain/value_objects/InvoiceId'; // Import VO if needed for assertions
import { InvoiceNumber } from '../../src/invoices/domain/value_objects/InvoiceNumber'; // Import VO if needed for assertions
import { InvoiceStatus } from '../../src/invoices/domain/value_objects/InvoiceStatus'; // Import VO if needed for assertions
import { Money } from '../../src/shared/domain/Money'; // Import Money if needed for assertions
import { LineItem } from '../../src/invoices/domain/value_objects/LineItem'; // Import VO if needed for assertions
import { TaxRate } from '../../src/invoices/domain/value_objects/TaxRate'; // Import VO if needed for assertions

// Define types for your expected response DTOs if not already available in tests
interface InvoiceResponseDTO {
  id: string;
  number: string;
  status: string;
  total: number;
  currency: string;
  lineItems: { description: string; amount: number; currency: string; taxRate: number }[];
  issuedDate: string; // ISO string
  dueDate?: string; // ISO string
  clientId: string;
  paidAmount: number;
  remainingBalance: number;
}

interface InvoiceListResponseDTO {
  data: InvoiceResponseDTO[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Define types for your request DTOs if not already available in tests
interface CreateInvoiceRequestDTO {
  number?: string; // Optional for auto-generation
  lineItems: { description: string; amount: number; currency: string; taxRate?: number }[];
  issuedDate: string; // ISO string
  dueDate?: string; // ISO string
  clientId: string;
}
interface ValidationErrorResponse {
  errors: { path: string; message: string }[]; // Joi validation error format
  error?: string; // Optional generic error message as well
}

interface GenericErrorResponse {
  errors?: { path: string; message: string }[]; // Optional if not validation
  error: string; // Generic error message format
}

type ErrorResponse = ValidationErrorResponse | GenericErrorResponse;
describe('Invoice API', () => {
  let app: any; // Express app instance
  let dbPool: Pool; // Database connection pool

  // Setup before running tests in this suite
  beforeAll(async () => {
    // Setup the database connection pool and ensure tables exist
    dbPool = await setupDatabase();
    // Create the Express app instance, passing the configured pool
    app = createServer(dbPool);
  });

  // Cleanup after running tests in this suite
  afterAll(async () => {
    // Close the database connection pool
    if (dbPool) {
      await dbPool.end();
    }
  });

  // Cleanup after each test (e.g., delete created invoices)
  afterEach(async () => {
    // Example: Clean up any invoices created during the test
    // This is optional but recommended for isolation.
    // Be careful with this in a real application to avoid deleting other test data.
    // A better approach might be to use a separate test database or transaction rollbacks.
    // For this example, we'll just log a reminder.
    console.log('Cleaning up test invoices... (Implement specific cleanup logic here)');
    // Example cleanup query (be very careful with this!):
    // await dbPool.query('DELETE FROM invoices WHERE number LIKE $1', ['%TEST_%']);
  });

  describe('POST /api/invoices', () => {
    it('should create a new invoice with auto-generated number and return 201', async () => {
      const newInvoiceData: CreateInvoiceRequestDTO = {
        lineItems: [
          {
            description: 'Test Service',
            amount: 100.00,
            currency: 'USD',
            taxRate: 8.5
          },
          {
            description: 'Test Product',
            amount: 50.00,
            currency: 'USD',
            taxRate: 5.0
          }
        ],
        issuedDate: new Date().toISOString(),
        dueDate: new Date(Date.now() + 86400000 * 30).toISOString(), // 30 days later
        clientId: 'test-client-123'
      };

      const response = await request(app)
        .post('/api/invoices')
        .send(newInvoiceData)
        .expect(201);

      const createdInvoice: InvoiceResponseDTO = response.body;

      // Assertions
      expect(createdInvoice.id).toBeDefined();
      expect(createdInvoice.number).toMatch(/^INV-\d{8}-\d{4}$/); // Check auto-generated format
      expect(createdInvoice.status).toBe('Issued');
      // Calculate expected total: (100 + 100*0.085) + (50 + 50*0.05) = 108.5 + 52.5 = 161.00
      expect(createdInvoice.total).toBeCloseTo(161.00, 2);
      expect(createdInvoice.currency).toBe('USD');
      expect(createdInvoice.lineItems).toHaveLength(2);
      expect(createdInvoice.paidAmount).toBe(0);
      expect(createdInvoice.remainingBalance).toBeCloseTo(161.00, 2);
      expect(createdInvoice.clientId).toBe('test-client-123');
      expect(new Date(createdInvoice.issuedDate).toISOString()).toBe(newInvoiceData.issuedDate);
      expect(new Date(createdInvoice.dueDate!).toISOString()).toBe(newInvoiceData.dueDate);
    });

    it('should return 400 if request body is invalid', async () => {
      const invalidInvoiceData = {
        // Missing required fields like lineItems, issuedDate, clientId
        number: 'TEST-INV-002'
      };

      const response = await request(app)
        .post('/api/invoices')
        .send(invalidInvoiceData)
        .expect(400);

      const errorResponse: any = response.body;
      expect(errorResponse.errors).toBeDefined();
      expect(Array.isArray(errorResponse.errors)).toBe(true);
      expect(errorResponse.errors.length).toBeGreaterThan(0);
    });

  });

  describe('GET /api/invoices/:id', () => {
    it('should return an invoice by ID if it exists', async () => {
      // First, create an invoice to retrieve
      const newInvoiceData: CreateInvoiceRequestDTO = {
        lineItems: [
          {
            description: 'Retrieval Test Service',
            amount: 300.00,
            currency: 'USD'
          }
        ],
        issuedDate: new Date().toISOString(),
        clientId: 'test-client-abc'
      };

      const createResponse = await request(app)
        .post('/api/invoices')
        .send(newInvoiceData)
        .expect(201);

      const createdInvoiceId = createResponse.body.id;

      // Now, retrieve the created invoice
      const response = await request(app)
        .get(`/api/invoices/${createdInvoiceId}`)
        .expect(200);

      const retrievedInvoice: InvoiceResponseDTO = response.body;
      console.log(retrievedInvoice.id, createdInvoiceId)
      // Assertions
      expect(retrievedInvoice.id).toBe(createdInvoiceId);
    });

    it('should return 404 if invoice does not exist', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000'; // A valid UUID format but non-existent

      const response = await request(app)
        .get(`/api/invoices/${nonExistentId}`)
        .expect(404);

      const errorResponse: any = response.body;
      expect(errorResponse.message).toBe('Invoice not found'); // Or check for specific error type/content
    });
  });

  describe('GET /api/invoices', () => {
    it('should return a list of invoices with pagination', async () => {
      // Create a few invoices first
      const invoiceData1: CreateInvoiceRequestDTO = {
        lineItems: [{ description: 'List Test 1', amount: 100.00, currency: 'USD' }],
        issuedDate: new Date().toISOString(),
        clientId: 'list-test-client-1'
      };
      const invoiceData2: CreateInvoiceRequestDTO = {
        lineItems: [{ description: 'List Test 2', amount: 200.00, currency: 'USD' }],
        issuedDate: new Date().toISOString(),
        clientId: 'list-test-client-2'
      };
      await request(app).post('/api/invoices').send(invoiceData1).expect(201);
      await request(app).post('/api/invoices').send(invoiceData2).expect(201);

      const response = await request(app)
        .get('/api/invoices?page=1&limit=10')
        .expect(200);

      const listResponse: InvoiceListResponseDTO = response.body;

      // Assertions
      expect(Array.isArray(listResponse.data)).toBe(true);
      expect(listResponse.data.length).toBeGreaterThanOrEqual(2); // Should have at least the 2 created
      expect(listResponse.pagination).toBeDefined();
      expect(listResponse.pagination.page).toBe(1);
      expect(listResponse.pagination.limit).toBe(10);
      expect(listResponse.pagination.total).toBeGreaterThanOrEqual(2);
      expect(listResponse.pagination.totalPages).toBeGreaterThanOrEqual(1);

      // Check if the returned invoices have expected fields
      const firstInvoice = listResponse.data[0];
      expect(firstInvoice.id).toBeDefined();
      expect(firstInvoice.number).toBeDefined();
      expect(firstInvoice.status).toBeDefined();
      expect(firstInvoice.total).toBeDefined();
      expect(firstInvoice.paidAmount).toBeDefined();
      expect(firstInvoice.remainingBalance).toBeDefined();
    });

    it('should return a filtered list of invoices based on search query', async () => {
      // Create invoices with specific client IDs for searching
      const invoiceData1: CreateInvoiceRequestDTO = {
        lineItems: [{ description: 'Search Test 1', amount: 100.00, currency: 'USD' }],
        issuedDate: new Date().toISOString(),
        clientId: 'search-test-client-123'
      };
      const invoiceData2: CreateInvoiceRequestDTO = {
        lineItems: [{ description: 'Search Test 2', amount: 200.00, currency: 'USD' }],
        issuedDate: new Date().toISOString(),
        clientId: 'another-client-456'
      };
      await request(app).post('/api/invoices').send(invoiceData1).expect(201);
      await request(app).post('/api/invoices').send(invoiceData2).expect(201);

      // Search for invoices matching 'search-test-client-123'
      const searchQuery = 'search-test-client-123';
      const response = await request(app)
        .get(`/api/invoices?search=${encodeURIComponent(searchQuery)}`)
        .expect(200);

      const listResponse: InvoiceListResponseDTO = response.body;

      // Assertions
      expect(Array.isArray(listResponse.data)).toBe(true);
      // Should find at least the invoice with clientId 'search-test-client-123'
      const foundInvoice = listResponse.data.find(inv => inv.clientId === searchQuery);
      expect(foundInvoice).toBeDefined();
      expect(foundInvoice!.clientId).toBe(searchQuery);
      // Total should reflect the count of matching invoices
      expect(listResponse.pagination.total).toBeGreaterThanOrEqual(1);
    });

  });
});