import { Payment } from "../entities/Payment";
import { PaymentId } from "../value_objects/PaymentId";
import { InvoiceId } from "../../../invoices/domain/value_objects/InvoiceId";
// Import the query DTO
import { PaymentListQuery } from "../../application/dtos/PaymentListDTO";

export interface PaymentRepository {
  save(payment: Payment): Promise<void>;
  findById(id: PaymentId): Promise<Payment | null>;
  findByInvoiceId(invoiceId: InvoiceId): Promise<Payment[]>;
  deleteById(id: PaymentId): Promise<boolean>; // Returns true if deleted, false if not found
  findAll(): Promise<Payment[]>;
  findMany(query: PaymentListQuery): Promise<{ payments: Payment[]; total: number }>;
}