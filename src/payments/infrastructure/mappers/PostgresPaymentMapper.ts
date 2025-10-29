/* eslint-disable @typescript-eslint/no-explicit-any */

import { PaymentMapper } from "../../application/mappers/PaymentMapper";
import { Payment } from "../../domain/entities/Payment";
import { PaymentResponseDTO } from "../../application/dtos/PaymentDTO";
import { PaymentReference } from "../../domain/value_objects/PaymentReference";
import { PaymentAmount } from "../../domain/value_objects/PaymentAmount";
import { PaymentDate } from "../../domain/value_objects/PaymentDate";
import { InvoiceId } from "../../../invoices/domain/value_objects/InvoiceId";

// Assuming a database model shape
interface PaymentDbModel {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  date: Date;
  invoice_id: string;
}

export class PostgresPaymentMapper implements PaymentMapper {
  toDTO(payment: Payment, remainingInvoiceBalance: number): PaymentResponseDTO {
    return {
      id: payment.id,
      reference: payment.reference.value,
      amount: payment.amount.amount,
      currency: payment.amount.currency,
      date: payment.date.value,
      invoiceId: payment.invoiceId.value,
      remainingInvoiceBalance // This would need to be calculated separately
    };
  }

  toDomain(raw: PaymentDbModel): Payment {
    const props = {
      reference: new PaymentReference(raw.reference),
      amount: new PaymentAmount({ amount: raw.amount, currency: raw.currency }),
      date: new PaymentDate(raw.date),
      invoiceId: new InvoiceId(raw.invoice_id)
    };

    return new Payment(props, raw.id);
  }

  toPersistence(payment: Payment): any { // Return type depends on ORM
    return {
      id: payment.id,
      reference: payment.reference.value,
      amount: payment.amount.amount,
      currency: payment.amount.currency,
      date: payment.date.value,
      invoice_id: payment.invoiceId.value
    };
  }
}