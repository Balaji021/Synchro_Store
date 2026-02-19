-- COMPLETE DATABASE SETUP SCRIPT
-- This will ensure all products exist and are properly linked across all tables

-- Step 1: Create/Update all products
INSERT INTO products (id, name, code, price, image, category, is_active) VALUES
('1', 'Fresh Apples', 'PRD001', 2.50, 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=200&h=200&fit=crop', 'Fruits', true),
('2', 'Organic Bananas', 'PRD002', 1.80, 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=200&h=200&fit=crop', 'Fruits', true),
('3', 'Whole Milk', 'PRD003', 3.00, 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200&h=200&fit=crop', 'Dairy', true),
('4', 'Sourdough Bread', 'PRD004', 4.50, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&h=200&fit=crop', 'Bakery', true),
('5', 'Free-Range Eggs', 'PRD005', 5.20, 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=200&h=200&fit=crop', 'Dairy', true),
('6', 'Cheddar Cheese', 'PRD006', 6.00, 'https://images.unsplash.com/photo-1618164436241-4473940d1f5c?w=200&h=200&fit=crop', 'Dairy', true),
('7', 'Chicken Breast', 'PRD007', 8.50, 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200&h=200&fit=crop', 'Meat', true),
('8', 'Tomato Sauce', 'PRD008', 2.80, 'https://images.unsplash.com/photo-1472476443507-c7a5948772fc?w=200&h=200&fit=crop', 'Condiments', true),
('9', 'Orange Juice', 'PRD009', 4.20, 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=200&h=200&fit=crop', 'Beverages', true),
('10', 'Greek Yogurt', 'PRD010', 3.80, 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=200&h=200&fit=crop', 'Dairy', true),
('11', 'Avocados', 'PRD011', 2.20, 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=200&h=200&fit=crop', 'Fruits', true),
('12', 'Salmon Fillet', 'PRD012', 12.50, 'https://images.unsplash.com/photo-1467003900919-a3741d99aeed?w=200&h=200&fit=crop', 'Seafood', true)
ON CONFLICT (id) DO UPDATE SET
name = EXCLUDED.name,
code = EXCLUDED.code,
price = EXCLUDED.price,
image = EXCLUDED.image,
category = EXCLUDED.category,
is_active = EXCLUDED.is_active,
updated_at = CURRENT_TIMESTAMP;

-- Step 2: Ensure vendors exist
INSERT INTO vendors (id, name, email, phone, is_active) VALUES
('1', 'John Smith', 'john@synchrostore.com', '+1 234 567 8901', true),
('2', 'Sarah Johnson', 'sarah@synchrostore.com', '+1 234 567 8902', true),
('3', 'Mike Wilson', 'mike@synchrostore.com', '+1 234 567 8903', true)
ON CONFLICT (id) DO UPDATE SET
name = EXCLUDED.name,
email = EXCLUDED.email,
phone = EXCLUDED.phone,
is_active = EXCLUDED.is_active;

-- Step 3: Clean up existing inventory to avoid conflicts
DELETE FROM inventory WHERE vendor_id = '1';

-- Step 4: Create inventory for all products
INSERT INTO inventory (id, product_id, vendor_id, quantity, low_stock_threshold, last_restocked, supplier_name, supplier_contact) VALUES
('inv-1', '1', '1', 150, 20, CURRENT_TIMESTAMP, 'Fresh Produce Co', '+1 234 567 1001'),
('inv-2', '2', '1', 80, 20, CURRENT_TIMESTAMP, 'Tropical Fruits Inc', '+1 234 567 1002'),
('inv-3', '3', '1', 60, 15, CURRENT_TIMESTAMP, 'Dairy Farms Ltd', '+1 234 567 1003'),
('inv-4', '4', '1', 40, 10, CURRENT_TIMESTAMP, 'Artisan Bakery', '+1 234 567 1004'),
('inv-5', '5', '1', 30, 10, CURRENT_TIMESTAMP, 'Free Range Farms', '+1 234 567 1005'),
('inv-6', '6', '1', 25, 8, CURRENT_TIMESTAMP, 'Cheese Masters', '+1 234 567 1006'),
('inv-7', '7', '1', 20, 10, CURRENT_TIMESTAMP, 'Premium Meats Co', '+1 234 567 1007'),
('inv-8', '8', '1', 100, 25, CURRENT_TIMESTAMP, 'Condiment World', '+1 234 567 1008'),
('inv-9', '9', '1', 45, 15, CURRENT_TIMESTAMP, 'Beverage Suppliers', '+1 234 567 1009'),
('inv-10', '10', '1', 35, 12, CURRENT_TIMESTAMP, 'Yogurt Factory', '+1 234 567 1010'),
('inv-11', '11', '1', 55, 20, CURRENT_TIMESTAMP, 'Avocado Growers', '+1 234 567 1011'),
('inv-12', '12', '1', 15, 8, CURRENT_TIMESTAMP, 'Seafood Direct', '+1 234 567 1012');

-- Step 5: Ensure tables exist and have proper structure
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

-- Step 6: Enable RLS and create policies if they don't exist
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE bill_items ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow all operations on products" ON products;
DROP POLICY IF EXISTS "Allow all operations on vendors" ON vendors;
DROP POLICY IF EXISTS "Allow all operations on inventory" ON inventory;
DROP POLICY IF EXISTS "Allow all operations on bills" ON bills;
DROP POLICY IF EXISTS "Allow all operations on bill_items" ON bill_items;

-- Create new policies
CREATE POLICY "Allow all operations on products" ON products FOR ALL USING (true);
CREATE POLICY "Allow all operations on vendors" ON vendors FOR ALL USING (true);
CREATE POLICY "Allow all operations on inventory" ON inventory FOR ALL USING (true);
CREATE POLICY "Allow all operations on bills" ON bills FOR ALL USING (true);
CREATE POLICY "Allow all operations on bill_items" ON bill_items FOR ALL USING (true);

-- Step 7: Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_inventory_product_id ON inventory(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_vendor_id ON inventory(vendor_id);
CREATE INDEX IF NOT EXISTS idx_bills_vendor_id ON bills(vendor_id);
CREATE INDEX IF NOT EXISTS idx_bills_bill_number ON bills(bill_number);
CREATE INDEX IF NOT EXISTS idx_bills_created_at ON bills(created_at);
CREATE INDEX IF NOT EXISTS idx_bill_items_bill_id ON bill_items(bill_id);
CREATE INDEX IF NOT EXISTS idx_bill_items_product_id ON bill_items(product_id);

-- Step 8: Verification query to check everything is set up correctly
SELECT 
    p.name as product_name,
    p.id as product_id,
    p.price,
    i.quantity as stock_quantity,
    i.low_stock_threshold,
    v.name as vendor_name
FROM products p
LEFT JOIN inventory i ON p.id = i.product_id
LEFT JOIN vendors v ON i.vendor_id = v.id
WHERE p.is_active = true
ORDER BY p.name;
