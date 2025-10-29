import { Invoice } from "../entities/Invoice";
import { InvoiceId } from "../value_objects/InvoiceId";
import { InvoiceNumber } from "../value_objects/InvoiceNumber";
// Import the query DTO
import { InvoiceListQuery } from "../../application/dtos/InvoiceListDTO";

export interface InvoiceRepository {
  save(invoice: Invoice): Promise<void>;
  findById(id: InvoiceId): Promise<Invoice | null>;
  findByNumber(number: InvoiceNumber): Promise<Invoice | null>;
  deleteById(id: InvoiceId): Promise<boolean>; // Returns true if deleted, false if not found
  findAll(): Promise<Invoice[]>;
  findMany(query: InvoiceListQuery): Promise<{ invoices: Invoice[]; total: number }>;
}