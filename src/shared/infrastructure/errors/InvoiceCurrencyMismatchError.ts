import { DomainError } from './DomainError';

export class InvoiceCurrencyMismatchError extends DomainError {
  constructor(message: string = "Invoice line items must have the same currency") {
    super(message);
    this.name = 'InvoiceCurrencyMismatchError';
  }
}