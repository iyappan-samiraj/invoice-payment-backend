export interface CreatePaymentDTO {
  reference: string;
  amount: number;
  currency: string;
  date: Date;
  invoiceId: string;
}

export interface UpdatePaymentDTO {
  id: string;
  reference?: string;
  amount?: number;
  currency?: string;
  date?: Date;
  invoiceId?: string;
}

export interface PaymentResponseDTO {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  date: Date;
  invoiceId: string;
  remainingInvoiceBalance: number; // Calculated after payment
}