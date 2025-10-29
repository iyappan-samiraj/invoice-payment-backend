/* eslint-disable @typescript-eslint/no-explicit-any */

import { InvoiceMapper } from "../../application/mappers/InvoiceMapper";
import { Invoice } from "../../domain/entities/Invoice";
import { InvoiceResponseDTO } from "../../application/dtos/InvoiceDTO";
import { InvoiceNumber } from "../../domain/value_objects/InvoiceNumber";
import { InvoiceStatus } from "../../domain/value_objects/InvoiceStatus";
// Remove InvoiceTotal import
// import { InvoiceTotal } from "../../domain/value_objects/InvoiceTotal";
import { LineItem } from "../../domain/value_objects/LineItem";
import { Money } from "../../../shared/domain/Money";
// Import TaxRate
import { TaxRate } from "../../domain/value_objects/TaxRate";

// Assuming a database model shape - line_items might now be an array of objects
interface InvoiceDbModel {
  id: string;
  number: string;
  status: string;
  total_amount: number; // Store the calculated total
  currency: string;
  // Example: line_items stored as JSON array of objects { description, amount, currency, tax_rate }
  line_items: { description: string; amount: number; currency: string; tax_rate: number }[];
  issued_date: Date;
  due_date?: Date;
  client_id: string;
}

export class PostgresInvoiceMapper implements InvoiceMapper {
  toDTO(invoice: Invoice, paidAmount: number, remainingBalance: number): InvoiceResponseDTO {
    return {
      id: invoice.id,
      number: invoice.number.value,
      status: invoice.status.value,
      // Use the calculated total amount from the domain object
      total: invoice.total.amount,
      currency: invoice.total.currency,
      // Map line items including the tax rate
      lineItems: invoice.lineItems.map(li => ({
        description: li.description,
        amount: li.amount.amount,
        currency: li.amount.currency,
        taxRate: li.taxRate.percentage // Include the tax rate percentage
      })),
      issuedDate: invoice.issuedDate,
      dueDate: invoice.dueDate,
      clientId: invoice.clientId,
      paidAmount,
      remainingBalance
    };
  }

  toDomain(raw: InvoiceDbModel): Invoice {
    // Map database line items to domain LineItem objects
    const lineItems = raw.line_items.map(item => new LineItem({
      description: item.description,
      amount: new Money({ amount: item.amount, currency: item.currency }),
      taxRate: new TaxRate(item.tax_rate) // Map tax_rate from DB
    }));

    const props = {
      number: new InvoiceNumber(raw.number),
      status: new InvoiceStatus(raw.status as any), // Cast carefully
      // Use the stored total amount and currency from DB
      total: new Money({ amount: raw.total_amount, currency: raw.currency }),
      lineItems,
      issuedDate: raw.issued_date,
      dueDate: raw.due_date,
      clientId: raw.client_id
    };

    // Note: Invoice.create is not used here as we are reconstructing from persistence
    // The total is already calculated and stored in the DB.
    return new Invoice(props, raw.id);
  }

  toPersistence(invoice: Invoice): any { // Return type depends on ORM
    return {
      id: invoice.id,
      number: invoice.number.value,
      status: invoice.status.value,
      // Store the calculated total amount
      total_amount: invoice.total.amount,
      currency: invoice.total.currency,
      // Store line items including tax rate
      line_items: invoice.lineItems.map(li => ({
        description: li.description,
        amount: li.amount.amount,
        currency: li.amount.currency,
        tax_rate: li.taxRate.percentage // Store tax rate percentage
      })),
      issued_date: invoice.issuedDate,
      due_date: invoice.dueDate,
      client_id: invoice.clientId
    };
  }
}