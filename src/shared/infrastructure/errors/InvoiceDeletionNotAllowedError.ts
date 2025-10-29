import { DomainError } from './DomainError';

export class InvoiceDeletionNotAllowedError extends DomainError {
  constructor(message: string = "Invoice deletion not allowed") {
    super(message);
    this.name = 'InvoiceDeletionNotAllowedError';
  }
}