-- Add inventory for all products
-- This will insert or update inventory items for vendor ID '1'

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
('inv-12', '12', '1', 15, 8, CURRENT_TIMESTAMP, 'Default Supplier', '+1 234 567 8900')
ON CONFLICT (id) DO UPDATE SET
quantity = EXCLUDED.quantity,
low_stock_threshold = EXCLUDED.low_stock_threshold,
last_updated = CURRENT_TIMESTAMP,
supplier_name = EXCLUDED.supplier_name,
supplier_contact = EXCLUDED.supplier_contact;
