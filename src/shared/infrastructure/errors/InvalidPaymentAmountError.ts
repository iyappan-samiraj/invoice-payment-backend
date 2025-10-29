import { DomainError } from './DomainError';

export class InvalidPaymentAmountError extends DomainError {
  constructor(message: string = "Payment amount is invalid") {
    super(message);
    this.name = 'InvalidPaymentAmountError';
  }
}