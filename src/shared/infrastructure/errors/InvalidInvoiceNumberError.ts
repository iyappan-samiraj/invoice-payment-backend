import { DomainError } from './DomainError';

export class InvalidInvoiceNumberError extends DomainError {
  constructor(message: string = "Invoice number is invalid") {
    super(message);
    // Ensure the name property of the error is set correctly
    this.name = 'InvalidInvoiceNumberError';
  }
}