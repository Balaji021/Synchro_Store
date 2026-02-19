-- Insert sample Tamil products for testing
INSERT INTO tamil_products (id, name, name_tamil, description, description_tamil, price, category, category_tamil, image, is_active, created_at, updated_at) VALUES
('tp-001', 'Apple', 'ஆப்பம்', 'Fresh red apples from Kashmir', 'காசியான் ஆப்பம் காசியான்', 25.00, 'Fruits', 'பழங்கள்', 'https://images.unsplash.com/photo-15608068874-1eb5450e819d1ddc8b6c9d8a7c5?w=200&h=200&fit=crop', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('tp-002', 'Banana', 'வாதி', 'Ripe yellow bananas', 'மஞியான் வாதி', 15.00, 'Fruits', 'பழங்கள்', 'https://images.unsplash.com/photo-1571771895923-1db02d50d2797c82ae3a82a8209809?w=200&h=200&fit=crop', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('tp-003', 'Milk', 'பால்', 'Fresh cow milk', 'பால் பசுத', 20.00, 'Dairy', 'பால் பசுத', 'https://images.unsplash.com/photo-1550580300-9219bdc1fe0e249a42785b293d448778?w=200&h=200&fit=crop', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('tp-004', 'Bread', 'ரொட்', 'Whole wheat bread', 'ரொட் பூட்டு', 30.00, 'Bakery', 'ரொட் பூட்டு', 'https://images.unsplash.com/photo-1509443522-1b3b4c60a9230a5e6a8c9f9a5?w=200&h=200&fit=crop', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('tp-005', 'Rice', 'அரிப்பு', 'Premium basmati rice', 'அரிப்பு பருவம்', 45.00, 'Grains', 'கேடிப்பு', 'https://images.unsplash.com/photo-15363093434-3d8e3c2fbb8690f0ec6b0?w=200&h=200&fit=crop', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Insert corresponding Tamil inventory items
INSERT INTO inventory (id, product_id, vendor_id, quantity, low_stock_threshold, last_updated, created_at) VALUES
('inv-tp-001', 'tp-001', '1', 50, 10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('inv-tp-002', 'tp-002', '1', 40, 10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('inv-tp-003', 'tp-003', '1', 30, 10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('inv-tp-004', 'tp-004', '1', 25, 10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('inv-tp-005', 'tp-005', '1', 35, 10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
