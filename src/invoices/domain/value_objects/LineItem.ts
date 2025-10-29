import { ValueObject } from "../../../shared/domain/ValueObject";
import { Money } from "../../../shared/domain/Money";
// Import the new TaxRate VO
import { TaxRate } from "./TaxRate";

export class LineItem extends ValueObject<{ description: string; amount: Money; taxRate: TaxRate }> {
  constructor(props: { description: string; amount: Money; taxRate: TaxRate }) {
    super(props);
  }

  get description(): string {
    return this.props.description;
  }

  get amount(): Money {
    return this.props.amount;
  }

  // Add the tax rate getter
  get taxRate(): TaxRate {
    return this.props.taxRate;
  }

  // Calculate the tax amount for this line item
  calculateTaxAmount(): Money {
    const taxAmountValue = this.props.amount.amount * this.props.taxRate.decimalValue;
    // Ensure the currency is maintained
    return new Money({ amount: taxAmountValue, currency: this.props.amount.currency });
  }
}