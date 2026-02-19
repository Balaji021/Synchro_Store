-- Check what products exist in your database
SELECT id, name, code, price, is_active FROM products ORDER BY name;

-- Check what inventory exists
SELECT id, product_id, vendor_id, quantity, low_stock_threshold FROM inventory ORDER BY product_id;

-- Check if there are any inventory items that don't match products
SELECT i.*, p.name as product_name 
FROM inventory i 
LEFT JOIN products p ON i.product_id = p.id 
WHERE p.id IS NULL;

-- Check products that don't have inventory
SELECT p.*, i.quantity as stock_quantity
FROM products p 
LEFT JOIN inventory i ON p.id = i.product_id 
WHERE i.product_id IS NULL OR i.quantity IS NULL;
