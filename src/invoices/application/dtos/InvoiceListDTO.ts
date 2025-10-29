/* eslint-disable @typescript-eslint/no-explicit-any */
// Define the structure for search, sort, and pagination parameters for invoices
export interface InvoiceListQuery {
  // Search
  search?: string; // e.g., search by invoice number or client ID
  // Sort
  sortBy?: 'number' | 'status' | 'total' | 'issuedDate' | 'dueDate' | 'clientId' | 'createdAt' | 'updatedAt'; // Add other fields as needed
  sortOrder?: 'ASC' | 'DESC'; // Default to ASC if not provided
  // Pagination
  page?: number; // Default to 1 if not provided
  limit?: number; // Default to 10 if not provided, max limit could be enforced
}

// Define the structure for the response
export interface InvoiceListResponseDTO {
  data: any[]; // The array of invoices (using the existing InvoiceResponseDTO structure)
  pagination: {
    page: number;
    limit: number;
    total: number; // Total number of records matching the query
    totalPages: number; // Total number of pages
  };
}