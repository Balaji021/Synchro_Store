-- Add inventory for products that currently have 0 stock
-- This will add stock for Paneer, Pineapple, Potato, and Shampoo

-- First, let's see what products exist and their current inventory
SELECT 
    p.id,
    p.name,
    p.code,
    COALESCE(i.quantity, 0) as current_stock
FROM products p
LEFT JOIN inventory i ON p.id = i.product_id AND i.vendor_id = '1'
WHERE p.is_active = true
ORDER BY p.name;

-- Now add inventory for products that have 0 stock or no inventory record
INSERT INTO inventory (id, product_id, vendor_id, quantity, low_stock_threshold) VALUES
-- Add inventory for common grocery items that might be missing
('inv-13', '13', '1', 50, 10), -- Paneer
('inv-14', '14', '1', 75, 15), -- Pineapple  
('inv-15', '15', '1', 100, 20), -- Potato
('inv-16', '16', '1', 40, 8),  -- Shampoo
('inv-17', '17', '1', 60, 12), -- Cabbage
('inv-18', '18', '1', 80, 16), -- Carrot
('inv-19', '19', '1', 45, 10), -- Grapes
('inv-20', '20', '1', 35, 8),  -- Ladies Finger
('inv-21', '21', '1', 55, 12), -- Oatmeal
('inv-22', '22', '1', 70, 15), -- Butter
ON CONFLICT (id) DO UPDATE SET
quantity = EXCLUDED.quantity,
low_stock_threshold = EXCLUDED.low_stock_threshold,
last_updated = CURRENT_TIMESTAMP;

-- If the above doesn't work because products don't exist, let's create the products first
INSERT INTO products (id, name, code, price, image, category, is_active) VALUES
('13', 'Paneer', 'PRD013', 8.00, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=200&h=200&fit=crop', 'Dairy', true),
('14', 'Pineapple', 'PRD014', 6.50, 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=200&h=200&fit=crop', 'Fruits', true),
('15', 'Potato', 'PRD015', 2.00, 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=200&h=200&fit=crop', 'Vegetables', true),
('16', 'Shampoo', 'PRD016', 12.00, 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=200&h=200&fit=crop', 'Personal Care', true),
('17', 'Cabbage', 'PRD017', 3.50, 'https://images.unsplash.com/photo-1546470427-e92b2c9c09d6?w=200&h=200&fit=crop', 'Vegetables', true),
('18', 'Carrot', 'PRD018', 2.80, 'https://images.unsplash.com/photo-1445282768818-728615cc910a?w=200&h=200&fit=crop', 'Vegetables', true),
('19', 'Grapes', 'PRD019', 7.50, 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=200&h=200&fit=crop', 'Fruits', true),
('20', 'Ladies Finger', 'PRD020', 4.00, 'https://images.unsplash.com/photo-1574319291285-3d2c2b1c5a6e?w=200&h=200&fit=crop', 'Vegetables', true),
('21', 'Oatmeal', 'PRD021', 5.50, 'https://images.unsplash.com/photo-1495211897882-a4f9a1a7c5a9?w=200&h=200&fit=crop', 'Breakfast', true),
('22', 'Butter', 'PRD022', 7.00, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=200&h=200&fit=crop', 'Dairy', true)
ON CONFLICT (id) DO UPDATE SET
name = EXCLUDED.name,
code = EXCLUDED.code,
price = EXCLUDED.price,
image = EXCLUDED.image,
category = EXCLUDED.category,
is_active = EXCLUDED.is_active,
updated_at = CURRENT_TIMESTAMP;

-- Now add inventory for these products
INSERT INTO inventory (id, product_id, vendor_id, quantity, low_stock_threshold) VALUES
('inv-13', '13', '1', 50, 10), -- Paneer
('inv-14', '14', '1', 75, 15), -- Pineapple  
('inv-15', '15', '1', 100, 20), -- Potato
('inv-16', '16', '1', 40, 8),  -- Shampoo
('inv-17', '17', '1', 60, 12), -- Cabbage
('inv-18', '18', '1', 80, 16), -- Carrot
('inv-19', '19', '1', 45, 10), -- Grapes
('inv-20', '20', '1', 35, 8),  -- Ladies Finger
('inv-21', '21', '1', 55, 12), -- Oatmeal
('inv-22', '22', '1', 70, 15)  -- Butter
ON CONFLICT (id) DO UPDATE SET
quantity = EXCLUDED.quantity,
low_stock_threshold = EXCLUDED.low_stock_threshold,
last_updated = CURRENT_TIMESTAMP;

-- Final verification - check all products with their inventory
SELECT 
    p.name as product_name,
    p.id as product_id,
    p.price,
    p.category,
    COALESCE(i.quantity, 0) as stock_quantity,
    COALESCE(i.low_stock_threshold, 0) as low_stock_threshold,
    CASE 
        WHEN COALESCE(i.quantity, 0) = 0 THEN 'OUT OF STOCK'
        WHEN COALESCE(i.quantity, 0) <= COALESCE(i.low_stock_threshold, 0) THEN 'LOW STOCK'
        ELSE 'IN STOCK'
    END as stock_status
FROM products p
LEFT JOIN inventory i ON p.id = i.product_id AND i.vendor_id = '1'
WHERE p.is_active = true
ORDER BY p.name;
