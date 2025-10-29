import { ValueObject } from "../../../shared/domain/ValueObject";

export class PaymentDate extends ValueObject<{ value: Date }> {
  constructor(value: Date) {
    super({ value });
  }

  get value(): Date {
    return this.props.value;
  }
}