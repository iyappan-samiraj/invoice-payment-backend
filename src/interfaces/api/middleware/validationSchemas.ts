import Joi from 'joi';

// --- Invoice Schemas ---

const createInvoiceSchema = Joi.object({
  lineItems: Joi.array().items(
    Joi.object({
      description: Joi.string().trim().min(1).required(),
      amount: Joi.number().positive().required(),
      currency: Joi.string().length(3).required(), // e.g., USD
      taxRate: Joi.number().min(0).max(100).optional() // Optional, defaults to 0
    }).required()
  ).min(1).required(), // At least one line item
  issuedDate: Joi.date().iso().required(),
  dueDate: Joi.date().iso().optional(), // Optional
  clientId: Joi.string().trim().min(1).required()
}).required();

const updateInvoiceSchema = Joi.object({
  number: Joi.string().trim().min(1).optional(),
  issuedDate: Joi.date().iso().optional(),
  dueDate: Joi.date().iso().optional(),
  clientId: Joi.string().trim().min(1).optional()
}).min(1); // At least one field must be present for update

const listInvoicesQuerySchema = Joi.object({
  search: Joi.string().trim().optional(),
  sortBy: Joi.string().valid('number', 'status', 'total', 'issuedDate', 'dueDate', 'clientId', 'createdAt', 'updatedAt').optional(),
  sortOrder: Joi.string().valid('ASC', 'DESC').optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional()
}).unknown(false); // Disallow unknown query parameters

// --- Payment Schemas ---

const createPaymentSchema = Joi.object({
  amount: Joi.number().positive().min(0.01).required(), // Must be > 0
  currency: Joi.string().length(3).required(), // e.g., USD
  date: Joi.date().iso().required(),
  invoiceId: Joi.string().uuid().required() // Must be a valid UUID
}).required();

const updatePaymentSchema = Joi.object({
  reference: Joi.string().trim().min(1).optional(),
  amount: Joi.number().positive().min(0.01).optional(),
  currency: Joi.string().length(3).optional(),
  date: Joi.date().iso().optional(),
  invoiceId: Joi.string().uuid().optional()
}).min(1); // At least one field must be present for update

const listPaymentsQuerySchema = Joi.object({
  search: Joi.string().trim().optional(),
  sortBy: Joi.string().valid('reference', 'amount', 'date', 'invoiceId', 'createdAt', 'updatedAt').optional(),
  sortOrder: Joi.string().valid('ASC', 'DESC').optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional()
}).unknown(false); // Disallow unknown query parameters

export {
  createInvoiceSchema,
  updateInvoiceSchema,
  listInvoicesQuerySchema,
  createPaymentSchema,
  updatePaymentSchema,
  listPaymentsQuerySchema
};