import { UseCase } from "../../../shared/domain/UseCase";
import { CreateInvoiceDTO, InvoiceResponseDTO } from "../dtos/InvoiceDTO";
import { InvoiceRepository } from "../../domain/repositories/InvoiceRepository";
import { Invoice } from "../../domain/entities/Invoice";
import { InvoiceNumber } from "../../domain/value_objects/InvoiceNumber";
// Remove InvoiceTotal import
// import { InvoiceTotal } from "../../domain/value_objects/InvoiceTotal";
import { LineItem } from "../../domain/value_objects/LineItem";
import { Money } from "../../../shared/domain/Money";
// Import TaxRate
import { TaxRate } from "../../domain/value_objects/TaxRate";
import { InvoiceMapper } from "../mappers/InvoiceMapper";
import { InvoiceAlreadyExistsError } from "../../../shared/infrastructure/errors/InvoiceAlreadyExistsError";

export class CreateInvoiceUseCase implements UseCase<CreateInvoiceDTO, InvoiceResponseDTO> {
  constructor(
    private invoiceRepo: InvoiceRepository,
    private mapper: InvoiceMapper
  ) { }

  async execute(request: CreateInvoiceDTO): Promise<InvoiceResponseDTO> {
    // Determine the invoice number
    let invoiceNumber: InvoiceNumber;
    if (request.number) {
      // If a number is provided in the request, check for duplicates
      const existingInvoice = await this.invoiceRepo.findByNumber(new InvoiceNumber(request.number));
      if (existingInvoice) {
        throw new InvoiceAlreadyExistsError("Invoice number already exists");
      }
      invoiceNumber = new InvoiceNumber(request.number);
    } else {
      // If no number is provided, generate one automatically
      invoiceNumber = InvoiceNumber.generate();
      // Optional: Double-check if generated number exists (though highly unlikely)
      const existingInvoice = await this.invoiceRepo.findByNumber(invoiceNumber);
      if (existingInvoice) {
        console.warn("Generated invoice number already exists, this is highly unlikely. Consider using a more robust generator.");
        invoiceNumber = InvoiceNumber.generate(); // Try once more
      }
    }

    // Process line items, now including tax rate
    const lineItems = request.lineItems.map(li => new LineItem({
      description: li.description,
      amount: new Money({ amount: li.amount, currency: li.currency }),
      // Assuming taxRate is provided in the DTO or has a default value
      taxRate: new TaxRate(li.taxRate || 0) // Use provided tax rate or default to 0% if not provided in DTO
    }));

    // Note: The total is now calculated inside Invoice.create based on line items and their taxes
    const invoice = Invoice.create({
      number: invoiceNumber,
      lineItems, // Pass the processed line items
      issuedDate: request.issuedDate,
      dueDate: request.dueDate,
      clientId: request.clientId
    });

    await this.invoiceRepo.save(invoice);

    // For new invoices, paidAmount is 0, remainingBalance is the calculated total
    return this.mapper.toDTO(invoice, 0, invoice.total.amount); // Use invoice.total.amount
  }
}