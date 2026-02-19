-- Create bills table
CREATE TABLE bills (
    id VARCHAR(50) PRIMARY KEY,
    bill_number VARCHAR(100) UNIQUE NOT NULL,
    date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_mode VARCHAR(20) CHECK (payment_mode IN ('cash', 'card', 'upi')) NOT NULL,
    vendor_id VARCHAR(50) REFERENCES vendors(id) ON DELETE CASCADE,
    vendor_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create bill_items table for bill line items
CREATE TABLE bill_items (
    id VARCHAR(50) PRIMARY KEY,
    bill_id VARCHAR(50) REFERENCES bills(id) ON DELETE CASCADE,
    product_id VARCHAR(50) REFERENCES products(id) ON DELETE CASCADE,
    product_name VARCHAR(255) NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
    total DECIMAL(10,2) NOT NULL CHECK (total >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable Row Level Security
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE bill_items ENABLE ROW LEVEL SECURITY;

-- Create policies (allow all operations for now)
CREATE POLICY "Allow all operations on bills" ON bills FOR ALL USING (true);
CREATE POLICY "Allow all operations on bill_items" ON bill_items FOR ALL USING (true);

-- Create index for better performance
CREATE INDEX idx_bills_vendor_id ON bills(vendor_id);
CREATE INDEX idx_bills_date ON bills(date);
CREATE INDEX idx_bill_items_bill_id ON bill_items(bill_id);
