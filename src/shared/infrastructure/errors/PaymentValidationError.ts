import { DomainError } from './DomainError';

export class PaymentValidationError extends DomainError {
  constructor(message: string = "Payment validation failed") {
    super(message);
    this.name = 'PaymentValidationError';
  }
}