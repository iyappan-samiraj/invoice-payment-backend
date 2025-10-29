/* eslint-disable @typescript-eslint/no-explicit-any */
// Define the structure for search, sort, and pagination parameters for payments
export interface PaymentListQuery {
  // Search
  search?: string; // e.g., search by reference or invoice ID
  // Sort
  sortBy?: 'reference' | 'amount' | 'date' | 'invoiceId' | 'createdAt' | 'updatedAt'; // Add other fields as needed
  sortOrder?: 'ASC' | 'DESC'; // Default to ASC if not provided
  // Pagination
  page?: number; // Default to 1 if not provided
  limit?: number; // Default to 10 if not provided, max limit could be enforced
}

// Define the structure for the response
export interface PaymentListResponseDTO {
  data: any[]; // The array of payments (using the existing PaymentResponseDTO structure)
  pagination: {
    page: number;
    limit: number;
    total: number; // Total number of records matching the query
    totalPages: number; // Total number of pages
  };
}