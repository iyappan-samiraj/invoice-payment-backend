import { ValueObject } from "../../../shared/domain/ValueObject";

export type InvoiceStatusValue = "Issued" | "Partially Paid" | "Paid" | "Overdue" | "Cancelled";

export class InvoiceStatus extends ValueObject<{ value: InvoiceStatusValue }> {
  constructor(value: InvoiceStatusValue) {
    super({ value });
  }

  get value(): InvoiceStatusValue {
    return this.props.value;
  }
}