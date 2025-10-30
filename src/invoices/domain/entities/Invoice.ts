import { Entity } from "../../../shared/domain/Entity";
import { InvoiceNumber } from "../value_objects/InvoiceNumber";
import { InvoiceStatus } from "../value_objects/InvoiceStatus";
import { Money } from "../../../shared/domain/Money";
import { LineItem } from "../value_objects/LineItem";
import { InvoiceCurrencyMismatchError } from "../../../shared/infrastructure/errors/InvoiceCurrencyMismatchError";

interface InvoiceProps {
  number: InvoiceNumber;
  status: InvoiceStatus;
  total: Money; // This is the calculated total including taxes
  lineItems: LineItem[];
  issuedDate: Date;
  dueDate?: Date;
  clientId: string;
}

export class Invoice extends Entity<InvoiceProps> {
  public constructor(props: InvoiceProps, id?: string) {
    super(props, id);
  }

  static create(props: Omit<InvoiceProps, 'status' | 'total'>, id?: string): Invoice {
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
      return new Money({ amount: 0, currency: 'USD' });
    }

    const currency = lineItems[0].amount.currency;
    let totalAmount = 0;

    for (const item of lineItems) {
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

  get total(): Money { // Change return type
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
    console.log(`[Invoice ${this.id}] Status marked as Paid.`);
  }

  markAsPartiallyPaid(): void {
    this.props.status = new InvoiceStatus("Partially Paid");
    console.log(`[Invoice ${this.id}] Status marked as Partially Paid.`);
  }

  markAsIssued(): void {
    this.props.status = new InvoiceStatus("Issued"); // Ensure this method exists
    console.log(`[Invoice ${this.id}] Status marked as Issued.`);
  }

  // Calculate remaining balance based on payments (requires PaymentService or aggregate knowledge)
  calculateRemainingBalance(paidAmount: number): number {
    const balance = this.props.total.amount - paidAmount;
    console.log(`[Invoice ${this.id}] Calculated remaining balance: ${balance} (Total: ${this.props.total.amount} - Paid: ${paidAmount})`);
    return balance;
  }

  // Business logic: cannot delete if paid
  canBeDeleted(): boolean {
    return this.props.status.value !== "Paid"; // Assuming paid invoices cannot be deleted
  }

  // Method to update status based on remaining balance
  updateStatusBasedOnBalance(remainingBalance: number): void {
    console.log(`[Invoice ${this.id}] updateStatusBasedOnBalance called with remainingBalance: ${remainingBalance}, total: ${this.props.total.amount} (type: ${typeof this.props.total.amount})`);

    const totalAmount = this.props.total.amount; // Get the amount from the Money object

    // Use a small epsilon for floating point comparison if necessary, or ensure types match
    // Since Money.amount should be a number, direct comparison should work if both are numbers.
    // The issue might be that total.amount is a string like "1234.00" if parsed directly from DB JSON/DECIMAL.
    // Let's ensure both are treated as numbers.
    const remainingBalanceNum = Number(remainingBalance) || 0;
    const totalAmountNum = Number(totalAmount);

    console.log(`[Invoice ${this.id}] Comparing remainingBalanceNum: ${remainingBalanceNum} with totalAmountNum: ${totalAmountNum}`);

    // Check if remaining balance equals the total amount (no payments applied)
    // Use toFixed(2) or similar if you need to handle fixed-point precision explicitly,
    // but comparing the raw numbers should work if they are both numeric.
    if (remainingBalanceNum === totalAmountNum) {
      console.log(`[Invoice ${this.id}] Remaining balance equals total. Setting status to Issued.`);
      this.markAsIssued(); // Set status to Issued if no payments have been applied
    } else if (remainingBalanceNum === 0) {
      console.log(`[Invoice ${this.id}] Remaining balance is 0. Setting status to Paid.`);
      this.markAsPaid(); // Set status to Paid if fully paid
    } else if (remainingBalanceNum > 0 && remainingBalanceNum < totalAmountNum) {
      console.log(`[Invoice ${this.id}] Remaining balance is ${remainingBalanceNum}. Setting status to Partially Paid.`);
      this.markAsPartiallyPaid(); // Set status to Partially Paid otherwise
    } else {
      // This case should ideally not happen with correct validation, but good to log
      console.log(`[Invoice ${this.id}] Remaining balance (${remainingBalanceNum}) is unexpected relative to total (${totalAmountNum}). Status not changed.`);
    }

    console.log(`[Invoice ${this.id}] Status after updateStatusBasedOnBalance: ${this.props.status.value}`);
  }
}