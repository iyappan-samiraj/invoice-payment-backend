import { Entity } from "../../../shared/domain/Entity";
import { InvoiceNumber } from "../value_objects/InvoiceNumber";
import { InvoiceStatus } from "../value_objects/InvoiceStatus";
import { Money } from "../../../shared/domain/Money";
import { LineItem } from "../value_objects/LineItem";
// Import the specific error
import { InvoiceCurrencyMismatchError } from "../../../shared/infrastructure/errors/InvoiceCurrencyMismatchError";

interface InvoiceProps {
  number: InvoiceNumber;
  status: InvoiceStatus;
  total: Money;
  lineItems: LineItem[];
  issuedDate: Date;
  dueDate?: Date;
  clientId: string;
}

export class Invoice extends Entity<InvoiceProps> {
  public constructor(props: InvoiceProps, id?: string) {
    super(props, id);
  }

  // Static method to create an invoice, calculating total including taxes
  static create(props: Omit<InvoiceProps, 'status' | 'total'>, id?: string): Invoice {
    // Calculate the total amount including taxes from line items
    const total = Invoice.calculateTotal(props.lineItems);

    const invoiceProps: InvoiceProps = {
      ...props,
      total, // Use the calculated total
      status: new InvoiceStatus("Issued") // Initial status
    };
    return new Invoice(invoiceProps, id);
  }

  // Method to calculate the total amount including taxes from line items
  private static calculateTotal(lineItems: LineItem[]): Money {
    if (lineItems.length === 0) {
      // Return a Money object with amount 0 if no items
      return new Money({ amount: 0, currency: 'USD' }); // Or handle currency differently if needed
    }

    const currency = lineItems[0].amount.currency; // Assume all items have the same currency for simplicity
    let totalAmount = 0;

    for (const item of lineItems) {
      // Use the specific error
      if (item.amount.currency !== currency) {
        throw new InvoiceCurrencyMismatchError("All line items must have the same currency");
      }
      totalAmount += item.amount.amount;
      totalAmount += item.calculateTaxAmount().amount; // Add tax amount for this item
    }

    return new Money({ amount: totalAmount, currency });
  }

  get number(): InvoiceNumber {
    return this.props.number;
  }

  get status(): InvoiceStatus {
    return this.props.status;
  }

  get total(): Money {
    return this.props.total;
  }

  get lineItems(): LineItem[] {
    return this.props.lineItems;
  }

  get issuedDate(): Date {
    return this.props.issuedDate;
  }

  get dueDate(): Date | undefined {
    return this.props.dueDate;
  }

  get clientId(): string {
    return this.props.clientId;
  }

  // Methods to update status based on payments
  markAsPaid(): void {
    this.props.status = new InvoiceStatus("Paid");
  }

  markAsPartiallyPaid(): void {
    this.props.status = new InvoiceStatus("Partially Paid");
  }

  markAsIssued(): void {
    this.props.status = new InvoiceStatus("Issued");
  }

  // Calculate remaining balance based on payments (requires PaymentService or aggregate knowledge)
  // This is a simplified version. In a full DDD setup, this might involve querying the PaymentService.
  calculateRemainingBalance(paidAmount: number): number {
    // Use the calculated total amount
    return this.props.total.amount - paidAmount;
  }

  // Business logic: cannot delete if paid
  canBeDeleted(): boolean {
    return this.props.status.value !== "Paid"; // Assuming paid invoices cannot be deleted
  }

  // Method to update status based on remaining balance
  updateStatusBasedOnBalance(remainingBalance: number): void {
    if (remainingBalance === 0) {
      this.markAsPaid();
    } else if (remainingBalance > 0 && remainingBalance < this.props.total.amount) {
      this.markAsPartiallyPaid();
    } else if (remainingBalance === this.props.total.amount) {
      this.markAsIssued(); // Or consider it unpaid
    }
  }
}