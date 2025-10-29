import { DomainError } from './DomainError';

export class InvalidTaxRateError extends DomainError {
  constructor(message: string = "Tax rate is invalid") {
    super(message);
    this.name = 'InvalidTaxRateError';
  }
}