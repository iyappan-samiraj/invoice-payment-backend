export interface CreateInvoiceDTO {
  number?: string; // Optional now for auto-generation
  // Update lineItems structure to include taxRate
  lineItems: { description: string; amount: number; currency: string; taxRate?: number }[]; // taxRate is optional, defaults to 0
  issuedDate: Date;
  dueDate?: Date;
  clientId: string;
}

export interface UpdateInvoiceDTO {
  id: string;
  number?: string;
  issuedDate?: Date;
  dueDate?: Date;
  clientId?: string;
}

export interface InvoiceResponseDTO {
  id: string;
  number: string;
  status: string;
  total: number; // The calculated total including taxes
  currency: string; // Currency of the total
  // Update lineItems structure in response DTO to include taxRate
  lineItems: { description: string; amount: number; currency: string; taxRate: number }[];
  issuedDate: Date;
  dueDate?: Date;
  clientId: string;
  paidAmount: number;
  remainingBalance: number;
}