-- First, let's see what products we actually have
-- Run this in Supabase SQL Editor to see your current product IDs

-- Then, update inventory to match your actual products
-- This script will update existing inventory records to match your product IDs

-- Update inventory for products that might have different IDs
UPDATE inventory SET product_id = '1' WHERE product_id LIKE '%apple%' OR id LIKE '%apple%';
UPDATE inventory SET product_id = '2' WHERE product_id LIKE '%banana%' OR id LIKE '%banana%';
UPDATE inventory SET product_id = '3' WHERE product_id LIKE '%milk%' OR id LIKE '%milk%';
UPDATE inventory SET product_id = '4' WHERE product_id LIKE '%bread%' OR id LIKE '%bread%';
UPDATE inventory SET product_id = '5' WHERE product_id LIKE '%egg%' OR id LIKE '%egg%';
UPDATE inventory SET product_id = '6' WHERE product_id LIKE '%cheese%' OR id LIKE '%cheese%';
UPDATE inventory SET product_id = '7' WHERE product_id LIKE '%chicken%' OR id LIKE '%chicken%';
UPDATE inventory SET product_id = '8' WHERE product_id LIKE '%sauce%' OR id LIKE '%sauce%';
UPDATE inventory SET product_id = '9' WHERE product_id LIKE '%juice%' OR id LIKE '%juice%';
UPDATE inventory SET product_id = '10' WHERE product_id LIKE '%yogurt%' OR id LIKE '%yogurt%';
UPDATE inventory SET product_id = '11' WHERE product_id LIKE '%avocado%' OR id LIKE '%avocado%';
UPDATE inventory SET product_id = '12' WHERE product_id LIKE '%salmon%' OR id LIKE '%salmon%';

-- If the above doesn't work, let's create inventory records for the actual products
-- First, delete any existing inventory to avoid conflicts
DELETE FROM inventory WHERE vendor_id = '1';

-- Then insert inventory for the actual product IDs
INSERT INTO inventory (id, product_id, vendor_id, quantity, low_stock_threshold, last_restocked, supplier_name, supplier_contact) VALUES
('inv-1', '1', '1', 150, 20, CURRENT_TIMESTAMP, 'Default Supplier', '+1 234 567 8900'),
('inv-2', '2', '1', 80, 20, CURRENT_TIMESTAMP, 'Default Supplier', '+1 234 567 8900'),
('inv-3', '3', '1', 60, 15, CURRENT_TIMESTAMP, 'Default Supplier', '+1 234 567 8900'),
('inv-4', '4', '1', 40, 10, CURRENT_TIMESTAMP, 'Default Supplier', '+1 234 567 8900'),
('inv-5', '5', '1', 30, 10, CURRENT_TIMESTAMP, 'Default Supplier', '+1 234 567 8900'),
('inv-6', '6', '1', 25, 8, CURRENT_TIMESTAMP, 'Default Supplier', '+1 234 567 8900'),
('inv-7', '7', '1', 20, 10, CURRENT_TIMESTAMP, 'Default Supplier', '+1 234 567 8900'),
('inv-8', '8', '1', 100, 25, CURRENT_TIMESTAMP, 'Default Supplier', '+1 234 567 8900'),
('inv-9', '9', '1', 45, 15, CURRENT_TIMESTAMP, 'Default Supplier', '+1 234 567 8900'),
('inv-10', '10', '1', 35, 12, CURRENT_TIMESTAMP, 'Default Supplier', '+1 234 567 8900'),
('inv-11', '11', '1', 55, 20, CURRENT_TIMESTAMP, 'Default Supplier', '+1 234 567 8900'),
('inv-12', '12', '1', 15, 8, CURRENT_TIMESTAMP, 'Default Supplier', '+1 234 567 8900');
