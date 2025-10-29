/* eslint-disable @typescript-eslint/no-explicit-any */
import { PaymentRepository } from "../../domain/repositories/PaymentRepository";
import { Payment } from "../../domain/entities/Payment";
import { PaymentId } from "../../domain/value_objects/PaymentId";
import { InvoiceId } from "../../../invoices/domain/value_objects/InvoiceId";
import { PostgresPaymentMapper } from "../mappers/PostgresPaymentMapper";
import { Pool, PoolClient } from 'pg'; // Example using pg
// Import the query DTO
import { PaymentListQuery } from "../../../payments/application/dtos/PaymentListDTO";

export class PostgresPaymentRepository implements PaymentRepository {
  constructor(
    private pool: Pool,
    private mapper: PostgresPaymentMapper
  ) { }

  async save(payment: Payment): Promise<void> {
    const client: PoolClient = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const data = this.mapper.toPersistence(payment);
      await client.query(`
        INSERT INTO payments (id, reference, amount, currency, date, invoice_id, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (id) DO UPDATE SET
          reference = EXCLUDED.reference,
          amount = EXCLUDED.amount,
          currency = EXCLUDED.currency,
          date = EXCLUDED.date,
          invoice_id = EXCLUDED.invoice_id,
          updated_at = NOW()
      `, [
        data.id, data.reference, data.amount, data.currency, data.date, data.invoice_id, data.created_at, data.updated_at
      ]);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async findById(id: PaymentId): Promise<Payment | null> {
    const res = await this.pool.query('SELECT * FROM payments WHERE id = $1', [id.value]);
    if (res.rows.length === 0) return null;
    return this.mapper.toDomain(res.rows[0]);
  }

  async findByInvoiceId(invoiceId: InvoiceId): Promise<Payment[]> {
    const res = await this.pool.query('SELECT * FROM payments WHERE invoice_id = $1', [invoiceId.value]);
    return res.rows.map(row => this.mapper.toDomain(row));
  }

  async deleteById(id: PaymentId): Promise<boolean> {
    const res = await this.pool.query('DELETE FROM payments WHERE id = $1 RETURNING id', [id.value]);
    return res.rowCount !== 0;
  }

  async findAll(): Promise<Payment[]> {
    const res = await this.pool.query('SELECT * FROM payments');
    return res.rows.map(row => this.mapper.toDomain(row));
  }

  // Implement the new findMany method
  async findMany(query: PaymentListQuery): Promise<{ payments: Payment[]; total: number }> {
    const { search, sortBy = 'created_at', sortOrder = 'ASC', page = 1, limit = 10 } = query;

    // Validate and sanitize inputs if necessary
    const offset = (page - 1) * limit;
    const validSortColumns = ['reference', 'amount', 'date', 'invoice_id', 'created_at', 'updated_at'];
    // Map DTO field names to DB column names
    const sortColumnMap: { [key: string]: string } = {
      reference: 'reference',
      amount: 'amount',
      date: 'date',
      invoiceId: 'invoice_id',
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    };
    const dbSortColumn = sortColumnMap[sortBy] || 'created_at'; // Default to created_at if invalid
    if (!validSortColumns.includes(dbSortColumn)) {
      throw new Error(`Invalid sort column: ${sortBy}`);
    }
    const dbSortOrder = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    const dbLimit = Math.min(limit, 100); // Enforce a max limit, adjust as needed
    const dbOffset = Math.max(0, offset); // Ensure offset is not negative

    let searchCondition = '';
    let searchParams: any[] = [];
    if (search) {
      searchCondition = `WHERE reference ILIKE $1 OR invoice_id ILIKE $1`; // Adjust search fields as needed
      searchParams = [`%${search}%`];
    }

    // Query for total count
    const countQuery = `SELECT COUNT(*) FROM payments ${searchCondition}`;
    const countRes = await this.pool.query(countQuery, searchParams);
    const total = parseInt(countRes.rows[0].count, 10);

    // Query for data
    const dataQuery = `
      SELECT * FROM payments
      ${searchCondition}
      ORDER BY ${dbSortColumn} ${dbSortOrder}
      LIMIT $${searchParams.length + 1} OFFSET $${searchParams.length + 2}
    `;
    const dataRes = await this.pool.query(dataQuery, [...searchParams, dbLimit, dbOffset]);

    const payments = dataRes.rows.map(row => this.mapper.toDomain(row));

    return { payments, total };
  }
}