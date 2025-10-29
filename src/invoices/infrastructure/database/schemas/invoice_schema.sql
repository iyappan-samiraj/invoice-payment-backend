CREATE TABLE IF NOT EXISTS invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    number VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Issued',
    total_amount DECIMAL(15, 2) NOT NULL, -- Store the calculated total including taxes
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    line_items JSONB NOT NULL, -- Array of objects {description, amount, currency, tax_rate}
    issued_date TIMESTAMP WITH TIME ZONE NOT NULL,
    due_date TIMESTAMP WITH TIME ZONE,
    client_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for performance
CREATE INDEX idx_invoices_number ON invoices(number);
CREATE INDEX idx_invoices_client_id ON invoices(client_id);