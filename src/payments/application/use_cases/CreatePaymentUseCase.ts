import { UseCase } from "../../../shared/domain/UseCase";
import { CreatePaymentDTO, PaymentResponseDTO } from "../dtos/PaymentDTO";
import { PaymentRepository } from "../../domain/repositories/PaymentRepository";
import { PaymentService } from "../../domain/services/PaymentService";
import { Payment } from "../../domain/entities/Payment";
import { PaymentReference } from "../../domain/value_objects/PaymentReference";
import { PaymentAmount } from "../../domain/value_objects/PaymentAmount";
import { PaymentDate } from "../../domain/value_objects/PaymentDate";
import { InvoiceId } from "../../../invoices/domain/value_objects/InvoiceId";
import { PaymentMapper } from "../mappers/PaymentMapper";
import { InvoiceService } from "../../../invoices/domain/services/InvoiceService";

export class CreatePaymentUseCase implements UseCase<CreatePaymentDTO, PaymentResponseDTO> {
  constructor(
    private paymentRepo: PaymentRepository,
    private paymentService: PaymentService,
    private invoiceService: InvoiceService, // To get remaining balance
    private mapper: PaymentMapper
  ) { }

  async execute(request: CreatePaymentDTO): Promise<PaymentResponseDTO> {
    // Determine the payment reference
    let paymentReference: PaymentReference;
    if (request.reference) {
      paymentReference = new PaymentReference(request.reference);
    } else {
      // If no reference is provided, generate one automatically
      paymentReference = PaymentReference.generate();
      // Optional: Check for uniqueness if necessary (though timestamp + random makes it unlikely)
      // For this implementation, we'll assume uniqueness.
    }

    const payment = Payment.create({
      reference: paymentReference, // Use the determined reference
      amount: new PaymentAmount({ amount: request.amount, currency: request.currency }),
      date: new PaymentDate(request.date),
      invoiceId: new InvoiceId(request.invoiceId)
    });

    await this.paymentService.createPayment(payment);

    // Calculate remaining balance after creation
    const { remainingBalance } = await this.invoiceService.getInvoiceWithBalance(payment.invoiceId) || { remainingBalance: 0 };

    return this.mapper.toDTO(payment, remainingBalance);
  }
}