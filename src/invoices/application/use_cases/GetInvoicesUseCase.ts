import { UseCase } from "../../../shared/domain/UseCase";
// Import the query and response DTOs
import { InvoiceListQuery, InvoiceListResponseDTO } from "../dtos/InvoiceListDTO";
import { InvoiceResponseDTO } from "../dtos/InvoiceDTO";
import { InvoiceRepository } from "../../domain/repositories/InvoiceRepository";
import { InvoiceMapper } from "../mappers/InvoiceMapper";
import { InvoiceService } from "../../domain/services/InvoiceService";
import { InvoiceId } from "../../domain/value_objects/InvoiceId";

export class GetInvoicesUseCase implements UseCase<InvoiceListQuery, InvoiceListResponseDTO> { // Change return type
  constructor(
    private invoiceRepo: InvoiceRepository,
    private invoiceService: InvoiceService, // To get balance for each invoice
    private mapper: InvoiceMapper
  ) { }

  async execute(query: InvoiceListQuery): Promise<InvoiceListResponseDTO> { // Accept query
    const { page = 1, limit = 10 } = query; // Default values

    // Call the new repository method
    const { invoices, total } = await this.invoiceRepo.findMany(query);

    const dtos: InvoiceResponseDTO[] = [];
    for (const invoice of invoices) {
      // Calculate paidAmount and remainingBalance for each invoice
      const { paidAmount, remainingBalance } = await this.invoiceService.getInvoiceWithBalance(new InvoiceId(invoice.id)) || { paidAmount: 0, remainingBalance: invoice.total.amount };
      dtos.push(this.mapper.toDTO(invoice, paidAmount, remainingBalance));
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