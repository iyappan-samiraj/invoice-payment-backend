import { ValueObject } from "../../../shared/domain/ValueObject";
// Import the specific error
import { InvalidTaxRateError } from "../../../shared/infrastructure/errors/InvalidTaxRateError";

export class TaxRate extends ValueObject<{ percentage: number }> {
  constructor(percentage: number) {
    // Use the specific error
    if (percentage < 0 || percentage > 100) {
      throw new InvalidTaxRateError("Tax rate must be between 0 and 100 percent");
    }
    super({ percentage });
  }

  get percentage(): number {
    return this.props.percentage;
  }

  // Convert percentage (e.g., 8.5) to a decimal (e.g., 0.085) for calculations
  get decimalValue(): number {
    return this.percentage / 100;
  }
}