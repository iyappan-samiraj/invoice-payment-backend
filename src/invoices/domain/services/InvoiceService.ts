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
    console.log(`calculatePaidAmountForInvoice called for invoice ${invoiceId.value}`);
    const payments = await this.paymentRepo.findByInvoiceId(invoiceId);
    console.log(`Found ${payments.length} payments for invoice ${invoiceId.value}`);
    console.log(`Payment objects retrieved:`, payments.map(p => ({ id: p.id, amount: p.amount, rawAmountValue: p.amount.amount }))); // Log individual amounts

    let totalPaid = 0;
    for (const payment of payments) {
      console.log(`Processing payment ${payment.id}, amount object:`, payment.amount, "raw amount value:", payment.amount.amount, "type:", typeof payment.amount.amount);
      // Ensure we are adding a number
      const amountToAdd = Number(payment.amount.amount);
      console.log(`Adding amount: ${amountToAdd} (converted from ${payment.amount.amount} of type ${typeof payment.amount.amount})`);
      totalPaid += amountToAdd;
      console.log(`Running total after payment ${payment.id}: ${totalPaid}`);
    }

    console.log(`Total paid amount calculated: ${totalPaid} (type: ${typeof totalPaid})`);
    return totalPaid;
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