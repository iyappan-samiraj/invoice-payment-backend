import { UseCase } from "../../../shared/domain/UseCase";
// Import the query and response DTOs
import { PaymentListQuery, PaymentListResponseDTO } from "../dtos/PaymentListDTO";
import { PaymentResponseDTO } from "../dtos/PaymentDTO";
import { PaymentRepository } from "../../domain/repositories/PaymentRepository";
import { InvoiceService } from "../../../invoices/domain/services/InvoiceService";
import { PaymentMapper } from "../mappers/PaymentMapper";

export class GetPaymentsUseCase implements UseCase<PaymentListQuery, PaymentListResponseDTO> { // Change return type
  constructor(
    private paymentRepo: PaymentRepository,
    private invoiceService: InvoiceService, // To calculate balances for each payment's invoice
    private mapper: PaymentMapper
  ) { }

  async execute(query: PaymentListQuery): Promise<PaymentListResponseDTO> { // Accept query
    const { page = 1, limit = 10 } = query; // Default values

    // Call the new repository method
    const { payments, total } = await this.paymentRepo.findMany(query);

    const dtos: PaymentResponseDTO[] = [];
    for (const payment of payments) {
      // Calculate remaining balance for the invoice associated with this payment
      const { remainingBalance } = await this.invoiceService.getInvoiceWithBalance(payment.invoiceId) || { remainingBalance: 0 };
      dtos.push(this.mapper.toDTO(payment, remainingBalance));
    }

    const totalPages = Math.ceil(total / limit);

    // Return the structured response including pagination info
    return {
      data: dtos,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    };
  }
}