import { UseCase } from "../../../shared/domain/UseCase";
import { UpdateInvoiceDTO, InvoiceResponseDTO } from "../dtos/InvoiceDTO";
import { InvoiceRepository } from "../../domain/repositories/InvoiceRepository";
import { InvoiceMapper } from "../mappers/InvoiceMapper";
import { InvoiceId } from "../../domain/value_objects/InvoiceId";
import { InvoiceNumber } from "../../domain/value_objects/InvoiceNumber";
import { InvoiceService } from "../../domain/services/InvoiceService";
// Import the specific errors
import { InvoiceNotFoundError } from "../../../shared/infrastructure/errors/InvoiceNotFoundError";
import { InvoiceAlreadyExistsError } from "../../../shared/infrastructure/errors/InvoiceAlreadyExistsError";

export class UpdateInvoiceUseCase implements UseCase<UpdateInvoiceDTO, InvoiceResponseDTO> {
  constructor(
    private invoiceRepo: InvoiceRepository,
    private invoiceService: InvoiceService, // Inject service to get balance
    private mapper: InvoiceMapper
  ) { }

  async execute(request: UpdateInvoiceDTO): Promise<InvoiceResponseDTO> {
    const invoiceId = new InvoiceId(request.id);
    const existingInvoice = await this.invoiceRepo.findById(invoiceId);
    if (!existingInvoice) {
      // Throw the specific error
      throw new InvoiceNotFoundError("Invoice not found");
    }

    // Handle updates (e.g., number, dates, client) - only update allowed fields
    if (request.number) {
      const newNumber = new InvoiceNumber(request.number);
      // Check for duplicate number if changing
      if (!existingInvoice.number.equals(newNumber)) {
        const duplicateInvoice = await this.invoiceRepo.findByNumber(newNumber);
        // Fix the comparison: check if duplicate exists AND it's not the same invoice being updated
        if (duplicateInvoice && duplicateInvoice.id !== existingInvoice.id) {
          // Throw the specific error
          throw new InvoiceAlreadyExistsError("Invoice number already exists");
        }
        existingInvoice.props.number = newNumber;
      }
    }
    if (request.issuedDate) existingInvoice.props.issuedDate = request.issuedDate;
    if (request.dueDate !== undefined) existingInvoice.props.dueDate = request.dueDate;
    if (request.clientId) existingInvoice.props.clientId = request.clientId;

    await this.invoiceRepo.save(existingInvoice);

    // Get updated balance and status
    const result = await this.invoiceService.getInvoiceWithBalance(invoiceId);
    if (!result) {
      throw new Error("Invoice disappeared after update"); // Should not happen
    }
    const { invoice, paidAmount, remainingBalance } = result;

    return this.mapper.toDTO(invoice, paidAmount, remainingBalance);
  }
}