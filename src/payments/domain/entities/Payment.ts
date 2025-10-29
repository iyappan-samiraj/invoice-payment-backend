import { Entity } from "../../../shared/domain/Entity";
import { PaymentReference } from "../value_objects/PaymentReference";
import { PaymentAmount } from "../value_objects/PaymentAmount";
import { PaymentDate } from "../value_objects/PaymentDate";
import { InvoiceId } from "../../../invoices/domain/value_objects/InvoiceId";

interface PaymentProps {
  reference: PaymentReference;
  amount: PaymentAmount;
  date: PaymentDate;
  invoiceId: InvoiceId; // Reference to Invoice
}

export class Payment extends Entity<PaymentProps> {
  public constructor(props: PaymentProps, id?: string) {
    super(props, id);
  }

  static create(props: PaymentProps, id?: string): Payment {
    // Validation could be added here or in VOs
    return new Payment(props, id);
  }

  get reference(): PaymentReference {
    return this.props.reference;
  }

  get amount(): PaymentAmount {
    return this.props.amount;
  }

  get date(): PaymentDate {
    return this.props.date;
  }

  get invoiceId(): InvoiceId {
    return this.props.invoiceId;
  }
}