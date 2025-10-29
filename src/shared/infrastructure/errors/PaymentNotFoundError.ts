import { DomainError } from './DomainError';

export class PaymentNotFoundError extends DomainError {
  constructor(message: string = "Payment not found") {
    super(message);
    this.name = 'PaymentNotFoundError';
  }
}