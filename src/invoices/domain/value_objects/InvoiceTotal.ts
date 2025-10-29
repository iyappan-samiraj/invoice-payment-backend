import { Money } from "../../../shared/domain/Money";

export class InvoiceTotal extends Money {
  constructor(props: { amount: number; currency: string }) {
    super(props);
  }
}