import { ValueObject } from "../../../shared/domain/ValueObject";

export class PaymentId extends ValueObject<{ value: string }> {
  constructor(value: string) {
    super({ value });
  }

  get value(): string {
    return this.props.value;
  }
}