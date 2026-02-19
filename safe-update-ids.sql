-- SAFE PRODUCT ID UPDATE SCRIPT
-- This will first check existing IDs and then update safely

-- Step 1: Check what product IDs currently exist
SELECT 'CURRENT PRODUCT IDs' as info, id, name, code FROM products ORDER BY id;

-- Step 2: Check if SYN IDs already exist
SELECT 'EXISTING SYN IDS' as info, id, name, code FROM products WHERE id LIKE 'SYN%' ORDER BY id;

-- Step 3: Update only products that don't already have SYN format
-- First, let's see which products need updating
SELECT 
    'PRODUCTS NEEDING UPDATE' as info,
    id, 
    name, 
    CASE 
        WHEN id LIKE 'SYN%' THEN 'ALREADY SYN FORMAT'
        WHEN id ~ '^\d+$' THEN 'NEEDS SYN FORMAT'
        ELSE 'OTHER FORMAT'
    END as status
FROM products 
ORDER BY id;

-- Step 4: Safe updates - only update numeric IDs that don't conflict
-- We'll use a transaction to ensure atomicity
BEGIN;

-- Update products with numeric IDs, checking for conflicts first
UPDATE products SET id = 'SYN001' WHERE id = '1' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN001');
UPDATE products SET id = 'SYN002' WHERE id = '2' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN002');
UPDATE products SET id = 'SYN003' WHERE id = '3' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN003');
UPDATE products SET id = 'SYN004' WHERE id = '4' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN004');
UPDATE products SET id = 'SYN005' WHERE id = '5' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN005');
UPDATE products SET id = 'SYN006' WHERE id = '6' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN006');
UPDATE products SET id = 'SYN007' WHERE id = '7' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN007');
UPDATE products SET id = 'SYN008' WHERE id = '8' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN008');
UPDATE products SET id = 'SYN009' WHERE id = '9' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN009');
UPDATE products SET id = 'SYN010' WHERE id = '10' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN010');
UPDATE products SET id = 'SYN011' WHERE id = '11' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN011');
UPDATE products SET id = 'SYN012' WHERE id = '12' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN012');
UPDATE products SET id = 'SYN013' WHERE id = '13' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN013');
UPDATE products SET id = 'SYN014' WHERE id = '14' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN014');
UPDATE products SET id = 'SYN015' WHERE id = '15' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN015');
UPDATE products SET id = 'SYN016' WHERE id = '16' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN016');
UPDATE products SET id = 'SYN017' WHERE id = '17' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN017');
UPDATE products SET id = 'SYN018' WHERE id = '18' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN018');
UPDATE products SET id = 'SYN019' WHERE id = '19' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN019');
UPDATE products SET id = 'SYN020' WHERE id = '20' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN020');
UPDATE products SET id = 'SYN021' WHERE id = '21' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN021');
UPDATE products SET id = 'SYN022' WHERE id = '22' AND NOT EXISTS (SELECT 1 FROM products WHERE id = 'SYN022');

COMMIT;

-- Step 5: Clean up and recreate inventory with current product IDs
DELETE FROM inventory WHERE vendor_id = '1';

-- Step 6: Create inventory for all current products (both SYN and other formats)
INSERT INTO inventory (id, product_id, vendor_id, quantity, low_stock_threshold) 
SELECT 
    'inv-' || p.id,
    p.id,
    '1',
    CASE 
        WHEN p.name LIKE '%Apple%' OR p.name LIKE '%Banana%' OR p.name LIKE '%Grapes%' OR p.name LIKE '%Pineapple%' THEN 80
        WHEN p.name LIKE '%Milk%' OR p.name LIKE '%Cheese%' OR p.name LIKE '%Yogurt%' OR p.name LIKE '%Paneer%' OR p.name LIKE '%Butter%' THEN 50
        WHEN p.name LIKE '%Bread%' OR p.name LIKE '%Egg%' THEN 40
        WHEN p.name LIKE '%Chicken%' OR p.name LIKE '%Salmon%' THEN 25
        WHEN p.name LIKE '%Potato%' OR p.name LIKE '%Cabbage%' OR p.name LIKE '%Carrot%' OR p.name LIKE '%Ladies%' THEN 100
        WHEN p.name LIKE '%Shampoo%' OR p.name LIKE '%Custard%' OR p.name LIKE '%Oatmeal%' THEN 35
        ELSE 60
    END,
    CASE 
        WHEN p.name LIKE '%Apple%' OR p.name LIKE '%Banana%' OR p.name LIKE '%Grapes%' OR p.name LIKE '%Pineapple%' THEN 20
        WHEN p.name LIKE '%Milk%' OR p.name LIKE '%Cheese%' OR p.name LIKE '%Yogurt%' OR p.name LIKE '%Paneer%' OR p.name LIKE '%Butter%' THEN 12
        WHEN p.name LIKE '%Bread%' OR p.name LIKE '%Egg%' THEN 10
        WHEN p.name LIKE '%Chicken%' OR p.name LIKE '%Salmon%' THEN 8
        WHEN p.name LIKE '%Potato%' OR p.name LIKE '%Cabbage%' OR p.name LIKE '%Carrot%' OR p.name LIKE '%Ladies%' THEN 25
        WHEN p.name LIKE '%Shampoo%' OR p.name LIKE '%Custard%' OR p.name LIKE '%Oatmeal%' THEN 10
        ELSE 15
    END
FROM products p 
WHERE p.is_active = true
ON CONFLICT (id) DO UPDATE SET
quantity = EXCLUDED.quantity,
low_stock_threshold = EXCLUDED.low_stock_threshold,
last_updated = CURRENT_TIMESTAMP;

-- Step 7: Final verification
SELECT 
    'FINAL PRODUCT STATUS' as info,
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
