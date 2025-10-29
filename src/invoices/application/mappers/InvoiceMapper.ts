import { Invoice } from "../../domain/entities/Invoice";
import { InvoiceResponseDTO } from "../dtos/InvoiceDTO";

export interface InvoiceMapper {
  toDTO(invoice: Invoice, paidAmount: number, remainingBalance: number): InvoiceResponseDTO;
}
