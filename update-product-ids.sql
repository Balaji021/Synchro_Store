-- UPDATE PRODUCT IDs TO FOLLOW SYN001 FORMAT
-- This will update all product IDs to follow the SYN001, SYN002, etc. pattern

-- Step 1: First, let's see current products
SELECT 'CURRENT PRODUCTS' as info, id, name, code, is_active FROM products ORDER BY id;

-- Step 2: Update product IDs to follow SYN001 format
-- We'll do this step by step to avoid conflicts

-- Update existing products with new SYN IDs
UPDATE products SET id = 'SYN001' WHERE id = '1';
UPDATE products SET id = 'SYN002' WHERE id = '2';
UPDATE products SET id = 'SYN003' WHERE id = '3';
UPDATE products SET id = 'SYN004' WHERE id = '4';
UPDATE products SET id = 'SYN005' WHERE id = '5';
UPDATE products SET id = 'SYN006' WHERE id = '6';
UPDATE products SET id = 'SYN007' WHERE id = '7';
UPDATE products SET id = 'SYN008' WHERE id = '8';
UPDATE products SET id = 'SYN009' WHERE id = '9';
UPDATE products SET id = 'SYN010' WHERE id = '10';
UPDATE products SET id = 'SYN011' WHERE id = '11';
UPDATE products SET id = 'SYN012' WHERE id = '12';

-- Update additional products if they exist
UPDATE products SET id = 'SYN013' WHERE id = '13';
UPDATE products SET id = 'SYN014' WHERE id = '14';
UPDATE products SET id = 'SYN015' WHERE id = '15';
UPDATE products SET id = 'SYN016' WHERE id = '16';
UPDATE products SET id = 'SYN017' WHERE id = '17';
UPDATE products SET id = 'SYN018' WHERE id = '18';
UPDATE products SET id = 'SYN019' WHERE id = '19';
UPDATE products SET id = 'SYN020' WHERE id = '20';
UPDATE products SET id = 'SYN021' WHERE id = '21';
UPDATE products SET id = 'SYN022' WHERE id = '22';

-- Step 3: Clean up existing inventory to avoid conflicts
DELETE FROM inventory WHERE vendor_id = '1';

-- Step 4: Create inventory with new SYN product IDs
INSERT INTO inventory (id, product_id, vendor_id, quantity, low_stock_threshold) VALUES
('inv-SYN001', 'SYN001', '1', 150, 20), -- Fresh Apples
('inv-SYN002', 'SYN002', '1', 80, 20),  -- Organic Bananas
('inv-SYN003', 'SYN003', '1', 60, 15),  -- Whole Milk
('inv-SYN004', 'SYN004', '1', 40, 10),  -- Sourdough Bread
('inv-SYN005', 'SYN005', '1', 30, 10),  -- Free-Range Eggs
('inv-SYN006', 'SYN006', '1', 25, 8),   -- Cheddar Cheese
('inv-SYN007', 'SYN007', '1', 20, 10),  -- Chicken Breast
('inv-SYN008', 'SYN008', '1', 100, 25), -- Tomato Sauce
('inv-SYN009', 'SYN009', '1', 45, 15),  -- Orange Juice
('inv-SYN010', 'SYN010', '1', 35, 12),  -- Greek Yogurt
('inv-SYN011', 'SYN011', '1', 55, 20),  -- Avocados
('inv-SYN012', 'SYN012', '1', 15, 8),   -- Salmon Fillet
('inv-SYN013', 'SYN013', '1', 50, 10),  -- Paneer
('inv-SYN014', 'SYN014', '1', 75, 15),  -- Pineapple
('inv-SYN015', 'SYN015', '1', 100, 20), -- Potato
('inv-SYN016', 'SYN016', '1', 40, 8),   -- Shampoo
('inv-SYN017', 'SYN017', '1', 60, 12),  -- Cabbage
('inv-SYN018', 'SYN018', '1', 80, 16),  -- Carrot
('inv-SYN019', 'SYN019', '1', 45, 10),  -- Grapes
('inv-SYN020', 'SYN020', '1', 35, 8),   -- Ladies Finger
('inv-SYN021', 'SYN021', '1', 55, 12),  -- Oatmeal
('inv-SYN022', 'SYN022', '1', 70, 15)   -- Butter
ON CONFLICT (id) DO UPDATE SET
quantity = EXCLUDED.quantity,
low_stock_threshold = EXCLUDED.low_stock_threshold,
last_updated = CURRENT_TIMESTAMP;

-- Step 5: Update any bill items that reference old product IDs
UPDATE bill_items SET product_id = 'SYN001' WHERE product_id = '1';
UPDATE bill_items SET product_id = 'SYN002' WHERE product_id = '2';
UPDATE bill_items SET product_id = 'SYN003' WHERE product_id = '3';
UPDATE bill_items SET product_id = 'SYN004' WHERE product_id = '4';
UPDATE bill_items SET product_id = 'SYN005' WHERE product_id = '5';
UPDATE bill_items SET product_id = 'SYN006' WHERE product_id = '6';
UPDATE bill_items SET product_id = 'SYN007' WHERE product_id = '7';
UPDATE bill_items SET product_id = 'SYN008' WHERE product_id = '8';
UPDATE bill_items SET product_id = 'SYN009' WHERE product_id = '9';
UPDATE bill_items SET product_id = 'SYN010' WHERE product_id = '10';
UPDATE bill_items SET product_id = 'SYN011' WHERE product_id = '11';
UPDATE bill_items SET product_id = 'SYN012' WHERE product_id = '12';
UPDATE bill_items SET product_id = 'SYN013' WHERE product_id = '13';
UPDATE bill_items SET product_id = 'SYN014' WHERE product_id = '14';
UPDATE bill_items SET product_id = 'SYN015' WHERE product_id = '15';
UPDATE bill_items SET product_id = 'SYN016' WHERE product_id = '16';
UPDATE bill_items SET product_id = 'SYN017' WHERE product_id = '17';
UPDATE bill_items SET product_id = 'SYN018' WHERE product_id = '18';
UPDATE bill_items SET product_id = 'SYN019' WHERE product_id = '19';
UPDATE bill_items SET product_id = 'SYN020' WHERE product_id = '20';
UPDATE bill_items SET product_id = 'SYN021' WHERE product_id = '21';
UPDATE bill_items SET product_id = 'SYN022' WHERE product_id = '22';

-- Step 6: Final verification
SELECT 
    'UPDATED PRODUCTS WITH SYN IDs' as info,
    p.id as product_id,
    p.name as product_name,
    p.code as product_code,
    COALESCE(i.quantity, 0) as stock_quantity,
    CASE 
        WHEN COALESCE(i.quantity, 0) = 0 THEN '❌ OUT OF STOCK'
        WHEN COALESCE(i.quantity, 0) <= COALESCE(i.low_stock_threshold, 0) THEN '⚠️ LOW STOCK'
        ELSE '✅ IN STOCK'
    END as stock_status
FROM products p
LEFT JOIN inventory i ON p.id = i.product_id AND i.vendor_id = '1'
WHERE p.is_active = true
ORDER BY p.id;
