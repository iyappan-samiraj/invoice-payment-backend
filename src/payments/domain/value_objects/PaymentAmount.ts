import { Money } from "../../../shared/domain/Money";

export class PaymentAmount extends Money {
  constructor(props: { amount: number; currency: string }) {
    super(props);
    if (props.amount <= 0) {
      throw new Error("Payment amount must be positive");
    }
  }
}