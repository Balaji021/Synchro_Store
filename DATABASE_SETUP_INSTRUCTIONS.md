# Database Setup Instructions for Bills Management

## Issue
The bills and bill_items tables don't exist in your Supabase database, causing the 404 error when trying to save bills.

## Solution
You need to execute the following SQL commands in your Supabase database:

### Option 1: Use Supabase SQL Editor (Recommended)
1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor** in the left sidebar
3. Click **New query**
4. Copy and paste the SQL below
5. Click **Run**

### Option 2: Use psql command line
If you have psql installed locally:
```bash
psql "postgresql://postgres.iggaqmgnfbsgregzcrmo:R%40hul123!@aws-0-ap-south-1.pooler.supabase.com:6543/postgres" -f create-bills-tables.sql
```

## SQL Commands to Execute

```sql
-- Create bills table
CREATE TABLE IF NOT EXISTS bills (
    id VARCHAR(50) PRIMARY KEY,
    vendor_id VARCHAR(50) REFERENCES vendors(id) ON DELETE CASCADE,
    bill_number VARCHAR(50) UNIQUE NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL CHECK (total_amount >= 0),
    payment_mode VARCHAR(20) NOT NULL DEFAULT 'cash' CHECK (payment_mode IN ('cash', 'card', 'upi')),
    status VARCHAR(20) NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'cancelled')),
    customer_name VARCHAR(255),
    customer_phone VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create bill items table
CREATE TABLE IF NOT EXISTS bill_items (
    id VARCHAR(50) PRIMARY KEY,
    bill_id VARCHAR(50) REFERENCES bills(id) ON DELETE CASCADE,
    product_id VARCHAR(50) REFERENCES products(id) ON DELETE CASCADE,
    product_name VARCHAR(255) NOT NULL,
    product_price DECIMAL(10,2) NOT NULL CHECK (product_price >= 0),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    total_price DECIMAL(10,2) NOT NULL CHECK (total_price >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable Row Level Security for bills
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE bill_items ENABLE ROW LEVEL SECURITY;

-- Create policies for bills
CREATE POLICY "Allow all operations on bills" ON bills FOR ALL USING (true);
CREATE POLICY "Allow all operations on bill_items" ON bill_items FOR ALL USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_bills_vendor_id ON bills(vendor_id);
CREATE INDEX IF NOT EXISTS idx_bills_bill_number ON bills(bill_number);
CREATE INDEX IF NOT EXISTS idx_bills_created_at ON bills(created_at);
CREATE INDEX IF NOT EXISTS idx_bill_items_bill_id ON bill_items(bill_id);
CREATE INDEX IF NOT EXISTS idx_bill_items_product_id ON bill_items(product_id);
```

## Verification
After running the SQL, you should see:
- `bills` table created in your database
- `bill_items` table created in your database
- Indexes created for performance
- RLS policies enabled

## Test the System
Once the tables are created:
1. Go to the billing page
2. Add some products to the bill
3. Click "Save Bill & Print"
4. Check if the bill is saved successfully
5. Navigate to "Past Bills" to see the saved bill

## Troubleshooting
If you still get errors:
1. Make sure you're connected to the correct Supabase project
2. Check that the tables were created in the public schema
3. Verify the RLS policies are enabled
4. Check the Supabase logs for any additional errors
