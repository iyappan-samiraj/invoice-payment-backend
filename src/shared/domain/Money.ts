import { ValueObject } from "./ValueObject";
export class Money extends ValueObject<{ amount: number; currency: string }> {
  constructor(props: { amount: number; currency: string }) {
    // Basic validation could happen here
    super(props);
  }

  get amount(): number {
    return this.props.amount;
  }

  get currency(): string {
    return this.props.currency;
  }

  // Add methods for arithmetic if needed (add, subtract, etc.)
  add(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new Error("Cannot add money with different currencies");
    }
    return new Money({ amount: this.amount + other.amount, currency: this.currency });
  }

  subtract(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new Error("Cannot subtract money with different currencies");
    }
    return new Money({ amount: this.amount - other.amount, currency: this.currency });
  }

  isPositive(): boolean {
    return this.amount > 0;
  }

  isNegative(): boolean {
    return this.amount < 0;
  }

  isZero(): boolean {
    return this.amount === 0;
  }

  isGreaterThanOrEqual(other: Money): boolean {
    if (this.currency !== other.currency) {
      throw new Error("Cannot compare money with different currencies");
    }
    return this.amount >= other.amount;
  }
}