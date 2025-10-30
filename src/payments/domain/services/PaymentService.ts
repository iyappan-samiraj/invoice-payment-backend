import { Payment } from "../entities/Payment";
import { PaymentRepository } from "../repositories/PaymentRepository";
import { InvoiceRepository } from "../../../invoices/domain/repositories/InvoiceRepository";
import { InvoiceService } from "../../../invoices/domain/services/InvoiceService";
import { PaymentId } from "../value_objects/PaymentId";
// Import specific errors
import { InvoiceNotFoundError } from "../../../shared/infrastructure/errors/InvoiceNotFoundError";
import { PaymentValidationError } from "../../../shared/infrastructure/errors/PaymentValidationError";
// Import Money for comparison
import { Money } from "../../../shared/domain/Money";

export class PaymentService {
  constructor(
    private paymentRepo: PaymentRepository,
    private invoiceRepo: InvoiceRepository,
    private invoiceService: InvoiceService // Inject Invoice Service
  ) { }

  async validatePaymentAgainstInvoice(payment: Payment): Promise<void> {
    const invoice = await this.invoiceRepo.findById(payment.invoiceId);
    if (!invoice) {
      // Throw the specific error
      throw new InvoiceNotFoundError(`Invoice with id ${payment.invoiceId.value} does not exist.`);
    }

    const { remainingBalance } = await this.invoiceService.getInvoiceWithBalance(payment.invoiceId) || { remainingBalance: invoice.total.amount };
    // Compare using Money object for currency safety
    const remainingBalanceMoney = new Money({ amount: remainingBalance, currency: payment.amount.currency });
    if (payment.amount.isGreaterThanOrEqual(remainingBalanceMoney)) {
      // Allow exact payment or overpayment (adjust logic if overpayment is not allowed)
      if (payment.amount.amount > remainingBalance) {
        // Throw the specific error
        throw new PaymentValidationError(`Payment amount ${payment.amount.amount} exceeds remaining balance ${remainingBalance}.`);
      }
    }
  }

  async createPayment(payment: Payment): Promise<void> {
    await this.validatePaymentAgainstInvoice(payment);
    await this.paymentRepo.save(payment);
    // Update invoice status after payment is saved
    await this.invoiceService.updateInvoiceStatusAfterPayment(payment.invoiceId);
  }

  async updatePayment(payment: Payment): Promise<void> {
    await this.validatePaymentAgainstInvoice(payment);
    await this.paymentRepo.save(payment);
    // Update invoice status after payment is updated
    await this.invoiceService.updateInvoiceStatusAfterPayment(payment.invoiceId);
  }

  async deletePayment(paymentId: PaymentId): Promise<boolean> {
    const payment = await this.paymentRepo.findById(paymentId);
    if (!payment) {
      console.log(`Payment with ID ${paymentId.value} not found for deletion.`);
      return false;
    }

    const invoiceId = payment.invoiceId;
    console.log(`Deleting payment ${paymentId.value} for invoice ${invoiceId.value}.`);

    // CRITICAL: Delete the payment from the repository FIRST
    const deleted = await this.paymentRepo.deleteById(paymentId);
    console.log(`Payment deletion result: ${deleted}`);

    if (deleted) {
      console.log(`Calling InvoiceService to update status for invoice ${invoiceId.value} after payment deletion.`);
      // NOW call the invoice service to recalculate and update status
      await this.invoiceService.updateInvoiceStatusAfterPaymentDeletion(invoiceId);
      console.log(`InvoiceService call completed for invoice ${invoiceId.value}.`);
    } else {
      console.log(`Payment deletion failed, not updating invoice status.`);
    }
    return deleted;
  }
}