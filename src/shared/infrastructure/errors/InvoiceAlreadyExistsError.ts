import { DomainError } from './DomainError';

export class InvoiceAlreadyExistsError extends DomainError {
  constructor(message: string = "Invoice already exists") {
    super(message);
    this.name = 'InvoiceAlreadyExistsError';
  }
}