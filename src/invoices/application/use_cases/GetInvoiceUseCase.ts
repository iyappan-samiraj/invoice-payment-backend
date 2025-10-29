import { UseCase } from "../../../shared/domain/UseCase";
import { InvoiceResponseDTO } from "../dtos/InvoiceDTO";
import { InvoiceRepository } from "../../domain/repositories/InvoiceRepository";
import { InvoiceService } from "../../domain/services/InvoiceService";
import { InvoiceId } from "../../domain/value_objects/InvoiceId";
import { InvoiceMapper } from "../mappers/InvoiceMapper";

export class GetInvoiceUseCase implements UseCase<{ id: string }, InvoiceResponseDTO | null> {
  constructor(
    private invoiceRepo: InvoiceRepository,
    private invoiceService: InvoiceService,
    private mapper: InvoiceMapper
  ) { }

  async execute(request: { id: string }): Promise<InvoiceResponseDTO | null> {
    const invoiceId = new InvoiceId(request.id);
    const result = await this.invoiceService.getInvoiceWithBalance(invoiceId);
    if (!result) return null;

    const { invoice, paidAmount, remainingBalance } = result;
    return this.mapper.toDTO(invoice, paidAmount, remainingBalance);
  }
}