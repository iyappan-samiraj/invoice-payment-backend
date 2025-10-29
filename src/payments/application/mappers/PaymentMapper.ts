import { Payment } from "../../domain/entities/Payment";
import { PaymentResponseDTO } from "../dtos/PaymentDTO";

export interface PaymentMapper {
  toDTO(payment: Payment, remainingInvoiceBalance: number): PaymentResponseDTO;
}