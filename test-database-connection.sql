-- Test database connectivity and product data
-- This script verifies that all products exist and are properly connected

-- Check if products table exists and has data
SELECT 'Products table count:' as info, COUNT(*) as count FROM products;

-- Check if inventory table exists and has data  
SELECT 'Inventory table count:' as info, COUNT(*) as count FROM inventory;

-- Show sample products with their inventory
SELECT 
    p.id,
    p.name,
    p.category,
    p.price,
    i.quantity as stock_quantity,
    i.low_stock_threshold,
    i.vendor_id
FROM products p
LEFT JOIN inventory i ON p.id = i.product_id
WHERE p.is_active = true
ORDER BY p.name
LIMIT 10;

-- Check categories
SELECT DISTINCT category as available_categories FROM products WHERE is_active = true ORDER BY category;
