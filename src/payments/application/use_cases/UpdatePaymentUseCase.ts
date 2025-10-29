import { UseCase } from "../../../shared/domain/UseCase";
import { UpdatePaymentDTO, PaymentResponseDTO } from "../dtos/PaymentDTO";
import { PaymentRepository } from "../../domain/repositories/PaymentRepository";
import { PaymentService } from "../../domain/services/PaymentService";
import { PaymentId } from "../../domain/value_objects/PaymentId";
import { PaymentReference } from "../../domain/value_objects/PaymentReference";
import { PaymentAmount } from "../../domain/value_objects/PaymentAmount";
import { PaymentDate } from "../../domain/value_objects/PaymentDate";
import { InvoiceId } from "../../../invoices/domain/value_objects/InvoiceId";
import { PaymentMapper } from "../mappers/PaymentMapper";
import { InvoiceService } from "../../../invoices/domain/services/InvoiceService";
// Import the specific error
import { PaymentNotFoundError } from "../../../shared/infrastructure/errors/PaymentNotFoundError";

export class UpdatePaymentUseCase implements UseCase<UpdatePaymentDTO, PaymentResponseDTO> {
  constructor(
    private paymentRepo: PaymentRepository,
    private paymentService: PaymentService,
    private invoiceService: InvoiceService, // To get remaining balance
    private mapper: PaymentMapper
  ) { }

  async execute(request: UpdatePaymentDTO): Promise<PaymentResponseDTO> {
    const paymentId = new PaymentId(request.id);
    const existingPayment = await this.paymentRepo.findById(paymentId);
    if (!existingPayment) {
      // Throw the specific error
      throw new PaymentNotFoundError("Payment not found");
    }

    // Apply updates
    if (request.reference) existingPayment.props.reference = new PaymentReference(request.reference);
    if (request.amount !== undefined && request.currency) existingPayment.props.amount = new PaymentAmount({ amount: request.amount, currency: request.currency });
    if (request.date) existingPayment.props.date = new PaymentDate(request.date);
    if (request.invoiceId) existingPayment.props.invoiceId = new InvoiceId(request.invoiceId);

    await this.paymentService.updatePayment(existingPayment);

    // Calculate remaining balance after update
    const { remainingBalance } = await this.invoiceService.getInvoiceWithBalance(existingPayment.invoiceId) || { remainingBalance: 0 };

    return this.mapper.toDTO(existingPayment, remainingBalance);
  }
}