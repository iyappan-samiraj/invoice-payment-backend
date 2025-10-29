import { ValueObject } from "../../../shared/domain/ValueObject";
import { InvalidInvoiceNumberError } from "../../../shared/infrastructure/errors/InvalidInvoiceNumberError";

export class InvoiceNumber extends ValueObject<{ value: string }> {
  constructor(value: string) {
    if (!value || value.trim().length === 0) {
      throw new InvalidInvoiceNumberError("Invoice number cannot be empty");
    }
    super({ value: value.trim() });
  }

  // Static method to generate a new invoice number
  static generate(): InvoiceNumber {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const day = String(now.getDate()).padStart(2, '0');
    const timestamp = `${year}${month}${day}`;
    const randomSuffix = Math.floor(1000 + Math.random() * 9000); // Generates a 4-digit random number

    const generatedValue = `INV-${timestamp}-${randomSuffix}`;
    return new InvoiceNumber(generatedValue);
  }

  get value(): string {
    return this.props.value;
  }
}