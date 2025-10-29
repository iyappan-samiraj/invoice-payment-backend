import { UseCase } from "../../../shared/domain/UseCase";
import { InvoiceRepository } from "../../domain/repositories/InvoiceRepository";
import { InvoiceService } from "../../domain/services/InvoiceService";
import { InvoiceId } from "../../domain/value_objects/InvoiceId";

export class DeleteInvoiceUseCase implements UseCase<{ id: string }, boolean> {
  constructor(
    private invoiceRepo: InvoiceRepository,
    private invoiceService: InvoiceService
  ) { }

  async execute(request: { id: string }): Promise<boolean> {
    const invoiceId = new InvoiceId(request.id);
    return await this.invoiceService.deleteInvoiceIfAllowed(invoiceId);
  }
}