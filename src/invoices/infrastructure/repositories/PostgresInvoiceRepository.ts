/* eslint-disable @typescript-eslint/no-explicit-any */
import { InvoiceRepository } from "../../domain/repositories/InvoiceRepository";
import { Invoice } from "../../domain/entities/Invoice";
import { InvoiceId } from "../../domain/value_objects/InvoiceId";
import { InvoiceNumber } from "../../domain/value_objects/InvoiceNumber";
import { PostgresInvoiceMapper } from "../mappers/PostgresInvoiceMapper";
import { Pool, PoolClient } from 'pg'; // Example using pg
// Import the query DTO
import { InvoiceListQuery } from "../../../invoices/application/dtos/InvoiceListDTO";

export class PostgresInvoiceRepository implements InvoiceRepository {
  constructor(
    private pool: Pool,
    private mapper: PostgresInvoiceMapper
  ) { }

  async save(invoice: Invoice): Promise<void> {
    const client: PoolClient = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const data = this.mapper.toPersistence(invoice); // Ensure this includes the updated status
      console.log(`Saving invoice to DB:`, data); // Debug log
      await client.query(`
      INSERT INTO invoices (id, number, status, total_amount, currency, line_items, issued_date, due_date, client_id, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      ON CONFLICT (id) DO UPDATE SET
        number = EXCLUDED.number,
        status = EXCLUDED.status, -- Ensure status is updated
        total_amount = EXCLUDED.total_amount,
        currency = EXCLUDED.currency,
        line_items = EXCLUDED.line_items,
        issued_date = EXCLUDED.issued_date,
        due_date = EXCLUDED.due_date,
        client_id = EXCLUDED.client_id,
        updated_at = NOW()
    `, [
        data.id, data.number, data.status, data.total_amount, data.currency,
        JSON.stringify(data.line_items), data.issued_date, data.due_date, data.client_id, data.created_at, data.updated_at
      ]);
      await client.query('COMMIT');
      console.log(`Invoice ${invoice.id} saved to DB successfully.`); // Debug log
    } catch (error) {
      await client.query('ROLLBACK');
      console.error("Error saving invoice:", error); // Debug log
      throw error;
    } finally {
      client.release();
    }
  }
  async findById(id: InvoiceId): Promise<Invoice | null> {
    const res = await this.pool.query('SELECT * FROM invoices WHERE id = $1', [id.value]);
    if (res.rows.length === 0) return null;
    return this.mapper.toDomain(res.rows[0]);
  }

  async findByNumber(number: InvoiceNumber): Promise<Invoice | null> {
    const res = await this.pool.query('SELECT * FROM invoices WHERE number = $1', [number.value]);
    if (res.rows.length === 0) return null;
    return this.mapper.toDomain(res.rows[0]);
  }

  async deleteById(id: InvoiceId): Promise<boolean> {
    const res = await this.pool.query('DELETE FROM invoices WHERE id = $1 RETURNING id', [id.value]);
    return res.rowCount !== 0;
  }

  async findAll(): Promise<Invoice[]> {
    const res = await this.pool.query('SELECT * FROM invoices');
    return res.rows.map(row => this.mapper.toDomain(row));
  }

  // Implement the new findMany method
  async findMany(query: InvoiceListQuery): Promise<{ invoices: Invoice[]; total: number }> {
    const { search, sortBy = 'created_at', sortOrder = 'ASC', page = 1, limit = 10 } = query;

    // Validate and sanitize inputs if necessary
    const offset = (page - 1) * limit;
    const validSortColumns = ['number', 'status', 'total_amount', 'issued_date', 'due_date', 'client_id', 'created_at', 'updated_at'];
    // Map DTO field names to DB column names
    const sortColumnMap: { [key: string]: string } = {
      number: 'number',
      status: 'status',
      total: 'total_amount',
      issuedDate: 'issued_date',
      dueDate: 'due_date',
      clientId: 'client_id',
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
      searchCondition = `WHERE number ILIKE $1 OR client_id ILIKE $1`; // Adjust search fields as needed
      searchParams = [`%${search}%`];
    }

    // Query for total count
    const countQuery = `SELECT COUNT(*) FROM invoices ${searchCondition}`;
    const countRes = await this.pool.query(countQuery, searchParams);
    const total = parseInt(countRes.rows[0].count, 10);

    // Query for data
    const dataQuery = `
      SELECT * FROM invoices
      ${searchCondition}
      ORDER BY ${dbSortColumn} ${dbSortOrder}
      LIMIT $${searchParams.length + 1} OFFSET $${searchParams.length + 2}
    `;
    const dataRes = await this.pool.query(dataQuery, [...searchParams, dbLimit, dbOffset]);

    const invoices = dataRes.rows.map(row => this.mapper.toDomain(row));

    return { invoices, total };
  }
}