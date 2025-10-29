import { DomainError } from './DomainError';

export class InvoiceNotFoundError extends DomainError {
  constructor(message: string = "Invoice not found") {
    super(message);
    this.name = 'InvoiceNotFoundError';
  }
}