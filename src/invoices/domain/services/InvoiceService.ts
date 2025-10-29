import { Invoice } from "../entities/Invoice";
import { InvoiceRepository } from "../repositories/InvoiceRepository";
import { PaymentRepository } from "../../../payments/domain/repositories/PaymentRepository";
import { InvoiceId } from "../value_objects/InvoiceId";
// Import the specific errors
import { InvoiceNotFoundError } from "../../../shared/infrastructure/errors/InvoiceNotFoundError";
import { InvoiceDeletionNotAllowedError } from "../../../shared/infrastructure/errors/InvoiceDeletionNotAllowedError";

export class InvoiceService {
  constructor(
    private invoiceRepo: InvoiceRepository,
    private paymentRepo: PaymentRepository // Inject Payment Repository
  ) { }

  async calculatePaidAmountForInvoice(invoiceId: InvoiceId): Promise<number> {
    const payments = await this.paymentRepo.findByInvoiceId(invoiceId);
    return payments.reduce((sum, payment) => sum + payment.amount.amount, 0);
  }

  async getInvoiceWithBalance(invoiceId: InvoiceId): Promise<{ invoice: Invoice; paidAmount: number; remainingBalance: number } | null> {
    const invoice = await this.invoiceRepo.findById(invoiceId);
    if (!invoice) return null;

    const paidAmount = await this.calculatePaidAmountForInvoice(invoiceId);
    const remainingBalance = invoice.calculateRemainingBalance(paidAmount);

    return { invoice, paidAmount, remainingBalance };
  }

  async updateInvoiceStatusAfterPayment(invoiceId: InvoiceId): Promise<void> {
    const invoiceWithBalance = await this.getInvoiceWithBalance(invoiceId);
    if (!invoiceWithBalance) {
      // Throw the specific error
      throw new InvoiceNotFoundError(`Invoice with id ${invoiceId.value} not found`);
    }

    const { invoice, remainingBalance } = invoiceWithBalance;
    invoice.updateStatusBasedOnBalance(remainingBalance);

    await this.invoiceRepo.save(invoice);
  }

  async updateInvoiceStatusAfterPaymentDeletion(invoiceId: InvoiceId): Promise<void> {
    // Re-calculate status after a payment is removed
    return this.updateInvoiceStatusAfterPayment(invoiceId);
  }

  async deleteInvoiceIfAllowed(invoiceId: InvoiceId): Promise<boolean> {
    const invoice = await this.invoiceRepo.findById(invoiceId);
    if (!invoice) return false;

    if (!invoice.canBeDeleted()) {
      // Throw the specific error
      throw new InvoiceDeletionNotAllowedError("Cannot delete a paid invoice.");
    }

    // Check if any payments exist for this invoice
    const payments = await this.paymentRepo.findByInvoiceId(invoiceId);
    if (payments.length > 0) {
      // Throw the specific error
      throw new InvoiceDeletionNotAllowedError("Cannot delete an invoice with associated payments.");
    }

    return await this.invoiceRepo.deleteById(invoiceId);
  }
}