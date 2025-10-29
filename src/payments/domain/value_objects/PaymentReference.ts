import { ValueObject } from "../../../shared/domain/ValueObject";
import { InvalidPaymentReferenceError } from "../../../shared/infrastructure/errors/InvalidPaymentReferenceError";

export class PaymentReference extends ValueObject<{ value: string }> {
  constructor(value: string) {
    if (!value || value.trim().length === 0) {
      throw new InvalidPaymentReferenceError("Payment reference cannot be empty");
    }
    super({ value: value.trim() });
  }

  // Static method to generate a new payment reference
  static generate(): PaymentReference {
    const now = new Date();
    const timestamp = now.getTime().toString(); // Milliseconds since epoch
    const randomSuffix = Math.floor(100000 + Math.random() * 900000); // Generates a 6-digit random number

    const generatedValue = `REF-${timestamp}-${randomSuffix}`;
    return new PaymentReference(generatedValue);
  }

  get value(): string {
    return this.props.value;
  }
}