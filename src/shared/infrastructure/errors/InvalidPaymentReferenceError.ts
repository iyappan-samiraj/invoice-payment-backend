import { DomainError } from './DomainError';

export class InvalidPaymentReferenceError extends DomainError {
  constructor(message: string = "Payment reference is invalid") {
    super(message);
    this.name = 'InvalidPaymentReferenceError';
  }
}