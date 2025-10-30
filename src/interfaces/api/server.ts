import express, { Application } from 'express';
import cors from 'cors';
import { createInvoiceRouter } from './routes/invoices';
import { createPaymentRouter } from './routes/payments';
import { Pool } from 'pg';
import { PostgresInvoiceRepository } from '../../invoices/infrastructure/repositories/PostgresInvoiceRepository';
import { PostgresPaymentRepository } from '../../payments/infrastructure/repositories/PostgresPaymentRepository';
import { PostgresInvoiceMapper } from '../../invoices/infrastructure/mappers/PostgresInvoiceMapper';
import { PostgresPaymentMapper } from '../../payments/infrastructure/mappers/PostgresPaymentMapper';
import { InvoiceService } from '../../invoices/domain/services/InvoiceService';
import { PaymentService } from '../../payments/domain/services/PaymentService';
import { CreateInvoiceUseCase } from '../../invoices/application/use_cases/CreateInvoiceUseCase';
import { UpdateInvoiceUseCase } from '../../invoices/application/use_cases/UpdateInvoiceUseCase';
import { DeleteInvoiceUseCase } from '../../invoices/application/use_cases/DeleteInvoiceUseCase';
import { GetInvoiceUseCase } from '../../invoices/application/use_cases/GetInvoiceUseCase';
// Import the new use case
import { GetInvoicesUseCase } from '../../invoices/application/use_cases/GetInvoicesUseCase';
import { CreatePaymentUseCase } from '../../payments/application/use_cases/CreatePaymentUseCase';
import { UpdatePaymentUseCase } from '../../payments/application/use_cases/UpdatePaymentUseCase';
import { DeletePaymentUseCase } from '../../payments/application/use_cases/DeletePaymentUseCase';
import { GetPaymentsUseCase } from '../../payments/application/use_cases/GetPaymentsUseCase';

export const createServer = (dbPool: Pool): Application => {
  const app: Application = express();

  app.use(cors());
  app.use(express.json());

  // --- Dependency Injection Setup ---
  const invoiceMapper = new PostgresInvoiceMapper();
  const paymentMapper = new PostgresPaymentMapper();

  const invoiceRepo = new PostgresInvoiceRepository(dbPool, invoiceMapper);
  const paymentRepo = new PostgresPaymentRepository(dbPool, paymentMapper);

  const invoiceService = new InvoiceService(invoiceRepo, paymentRepo);
  const paymentService = new PaymentService(paymentRepo, invoiceRepo, invoiceService);

  // --- Use Cases ---
  const createInvoiceUseCase = new CreateInvoiceUseCase(invoiceRepo, invoiceMapper);
  const updateInvoiceUseCase = new UpdateInvoiceUseCase(invoiceRepo, invoiceService, invoiceMapper);
  const deleteInvoiceUseCase = new DeleteInvoiceUseCase(invoiceRepo, invoiceService);
  const getInvoiceUseCase = new GetInvoiceUseCase(invoiceRepo, invoiceService, invoiceMapper);
  // Instantiate the new use case
  const getInvoicesUseCase = new GetInvoicesUseCase(invoiceRepo, invoiceService, invoiceMapper);

  const createPaymentUseCase = new CreatePaymentUseCase(paymentRepo, paymentService, invoiceService, paymentMapper);
  const updatePaymentUseCase = new UpdatePaymentUseCase(paymentRepo, paymentService, invoiceService, paymentMapper);
  const deletePaymentUseCase = new DeletePaymentUseCase(paymentService);
  const getPaymentsUseCase = new GetPaymentsUseCase(paymentRepo, invoiceService, paymentMapper);
  // For cold start and health check up
  app.get('/health', (req, res) => {
    res.status(200).send('OK');
  });

  // --- Routes ---
  app.use('/api/invoices', createInvoiceRouter(
    createInvoiceUseCase,
    updateInvoiceUseCase,
    deleteInvoiceUseCase,
    getInvoiceUseCase,
    // Pass the new use case
    getInvoicesUseCase
  ));

  app.use('/api/payments', createPaymentRouter(
    createPaymentUseCase,
    updatePaymentUseCase,
    deletePaymentUseCase,
    getPaymentsUseCase
  ));

  return app;
};