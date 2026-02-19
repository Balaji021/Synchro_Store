-- Insert initial vendors
INSERT INTO vendors (id, name, email, phone, is_active) VALUES
('1', 'John Smith', 'john@synchrostore.com', '+1 234 567 8901', true),
('2', 'Sarah Johnson', 'sarah@synchrostore.com', '+1 234 567 8902', true),
('3', 'Mike Wilson', 'mike@synchrostore.com', '+1 234 567 8903', true);

-- Insert initial products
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
('12', 'Salmon Fillet', 'PRD012', 12.50, 'https://images.unsplash.com/photo-1467003900919-a3741d99aeed?w=200&h=200&fit=crop', 'Seafood', true);

-- Insert initial inventory data
INSERT INTO inventory (id, product_id, vendor_id, quantity, low_stock_threshold) VALUES
('inv-1', '1', '1', 150, 20),
('inv-2', '2', '1', 80, 20),
('inv-3', '3', '1', 60, 15),
('inv-4', '4', '1', 40, 10),
('inv-5', '5', '1', 30, 10),
('inv-6', '6', '1', 25, 8),
('inv-7', '7', '1', 20, 10),
('inv-8', '8', '1', 100, 25),
('inv-9', '9', '1', 45, 15),
('inv-10', '10', '1', 35, 12),
('inv-11', '11', '1', 55, 20),
('inv-12', '12', '1', 15, 8);
