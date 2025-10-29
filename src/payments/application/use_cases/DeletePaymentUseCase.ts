import { UseCase } from "../../../shared/domain/UseCase";
import { PaymentService } from "../../domain/services/PaymentService";
import { PaymentId } from "../../domain/value_objects/PaymentId";

export class DeletePaymentUseCase implements UseCase<{ id: string }, boolean> {
  constructor(
    private paymentService: PaymentService
  ) { }

  async execute(request: { id: string }): Promise<boolean> {
    const paymentId = new PaymentId(request.id);
    return await this.paymentService.deletePayment(paymentId);
  }
}