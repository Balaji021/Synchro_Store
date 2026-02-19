    -- Tamil Products and Inventory Database Setup
    -- Separate database for Tamil language products

    -- Enable necessary extensions
    CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

    -- Tamil Products Table
    CREATE TABLE IF NOT EXISTS tamil_products (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(255) NOT NULL,
        name_tamil VARCHAR(255) NOT NULL,
        description TEXT,
        description_tamil TEXT,
        price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
        category VARCHAR(100) NOT NULL,
        category_tamil VARCHAR(100) NOT NULL,
        image TEXT,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    -- Tamil Inventory Table
    CREATE TABLE IF NOT EXISTS tamil_inventory (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        product_id UUID NOT NULL REFERENCES tamil_products(id) ON DELETE CASCADE,
        quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
        low_stock_threshold INTEGER DEFAULT 5 CHECK (low_stock_threshold >= 0),
        vendor_id VARCHAR(255) NOT NULL DEFAULT '1',
        last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(product_id, vendor_id)
    );

    -- Enable Row Level Security
    ALTER TABLE tamil_products ENABLE ROW LEVEL SECURITY;
    ALTER TABLE tamil_inventory ENABLE ROW LEVEL SECURITY;

    -- Policies for Tamil Products
    CREATE POLICY "Anyone can view active tamil products" ON tamil_products
        FOR SELECT USING (is_active = true);

    CREATE POLICY "Anyone can insert tamil products" ON tamil_products
        FOR INSERT WITH CHECK (true);

    CREATE POLICY "Anyone can update own tamil products" ON tamil_products
        FOR UPDATE USING (true);

    CREATE POLICY "Anyone can delete own tamil products" ON tamil_products
        FOR DELETE USING (true);

    -- Policies for Tamil Inventory
    CREATE POLICY "Vendors can view their own tamil inventory" ON tamil_inventory
        FOR SELECT USING (vendor_id = auth.uid()::text OR vendor_id = '1');

    CREATE POLICY "Vendors can insert their own tamil inventory" ON tamil_inventory
        FOR INSERT WITH CHECK (vendor_id = auth.uid()::text OR vendor_id = '1');

    CREATE POLICY "Vendors can update their own tamil inventory" ON tamil_inventory
        FOR UPDATE USING (vendor_id = auth.uid()::text OR vendor_id = '1');

    CREATE POLICY "Vendors can delete their own tamil inventory" ON tamil_inventory
        FOR DELETE USING (vendor_id = auth.uid()::text OR vendor_id = '1');

    -- Indexes for better performance
    CREATE INDEX IF NOT EXISTS idx_tamil_products_active ON tamil_products(is_active);
    CREATE INDEX IF NOT EXISTS idx_tamil_products_category ON tamil_products(category);
    CREATE INDEX IF NOT EXISTS idx_tamil_inventory_product ON tamil_inventory(product_id);
    CREATE INDEX IF NOT EXISTS idx_tamil_inventory_vendor ON tamil_inventory(vendor_id);
    CREATE INDEX IF NOT EXISTS idx_tamil_inventory_updated ON tamil_inventory(last_updated);

    -- Function to update updated_at timestamp
    CREATE OR REPLACE FUNCTION update_tamil_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
        NEW.updated_at = NOW();
        RETURN NEW;
    END;
    $$ language 'plpgsql';

    -- Trigger to automatically update updated_at
    CREATE TRIGGER update_tamil_products_updated_at 
        BEFORE UPDATE ON tamil_products 
        FOR EACH ROW EXECUTE FUNCTION update_tamil_updated_at_column();

    -- Insert sample Tamil products
    INSERT INTO tamil_products (name, name_tamil, description, description_tamil, price, category, category_tamil, image, is_active) VALUES
    -- Beverages (பானங்கள்)
    ('Tea', 'தேநீர்', 'Fresh Indian tea', 'புதிய இந்திய தேநீர்', 10.00, 'Beverages', 'பானங்கள்', '/api/placeholder/100/100', true),
    ('Coffee', 'காப்பி', 'South Indian filter coffee', 'தென்னிந்திய வடிகட்டி காப்பி', 15.00, 'Beverages', 'பானங்கள்', '/api/placeholder/100/100', true),
    ('Juice', 'ஜூஸ்', 'Fresh fruit juice', 'புதிய பழ ஜூஸ்', 25.00, 'Beverages', 'பானங்கள்', '/api/placeholder/100/100', true),
    ('Lassi', 'லஸ்ஸி', 'Sweet yogurt drink', 'இனிப்பமான தயிர் பானம்', 20.00, 'Beverages', 'பானங்கள்', '/api/placeholder/100/100', true),

    -- Snacks (தின்பண்பங்கள்)
    ('Samosa', 'சமோசா', 'Crispy pastry with potato filling', 'உருளைக்கிழங்கு நிரப்பிய கருடை பஸ்ட்ரி', 12.00, 'Snacks', 'தின்பண்பங்கள்', '/api/placeholder/100/100', true),
    ('Vada', 'வடை', 'Traditional South Indian snack', 'பாரம்பரிய தென்னிந்திய தின்பண்பம்', 10.00, 'Snacks', 'தின்பண்பங்கள்', '/api/placeholder/100/100', true),
    ('Bajji', 'பஜ்ஜி', 'Fritters with vegetables', 'காய்கறிகளுடன் கறண்டம்', 15.00, 'Snacks', 'தின்பண்பங்கள்', '/api/placeholder/100/100', true),
    ('Bonda', 'போண்டா', 'Deep-fried snack', 'எண்ணெயிலில் பொரித்த தின்பண்பம்', 12.00, 'Snacks', 'தின்பண்பங்கள்', '/api/placeholder/100/100', true),

    -- Meals (உணவுகள்)
    ('Dosa', 'தோசை', 'South Indian pancake', 'தென்னிந்திய பன்றீர்', 30.00, 'Meals', 'உணவுகள்', '/api/placeholder/100/100', true),
    ('Idli', 'இட்லி', 'Steamed rice cake', 'நீராவில் செய்யப்பட்ட அரிசி கேக்', 25.00, 'Meals', 'உணவுகள்', '/api/placeholder/100/100', true),
    ('Rice', 'அரிசி', 'Steamed rice with curry', 'கறிக்கறியுடன் செய்யப்பட்ட அரிசி', 40.00, 'Meals', 'உணவுகள்', '/api/placeholder/100/100', true),
    ('Meals', 'உணவு', 'Complete meal with varieties', 'வகைகளுடன் கூடிய முழு உணவு', 60.00, 'Meals', 'உணவுகள்', '/api/placeholder/100/100', true),

    -- Sweets (இனிப்பங்கள்)
    ('Laddu', 'லட்டு', 'Traditional sweet ball', 'பாரம்பரிய இனிப்பம்', 8.00, 'Sweets', 'இனிப்பங்கள்', '/api/placeholder/100/100', true),
    ('Jalebi', 'ஜலேபி', 'Sweet spiral dessert', 'இனிப்பமான சுருள் இனிப்பம்', 10.00, 'Sweets', 'இனிப்பங்கள்', '/api/placeholder/100/100', true),
    ('Mysore Pak', 'மைசூர் பாக்', 'Rich sweet dessert', 'பருப்பமான இனிப்பம்', 15.00, 'Sweets', 'இனிப்பங்கள்', '/api/placeholder/100/100', true),
    ('Halwa', 'அல்வா', 'Sweet pudding', 'இனிப்பமான புட்டிங்', 12.00, 'Sweets', 'இனிப்பங்கள்', '/api/placeholder/100/100', true),

    -- Miscellaneous (மற்றவை)
    ('Water Bottle', 'தண்ணீர் பாட்டில்', 'Mineral water', 'கனிரக தண்ணீர்', 20.00, 'Miscellaneous', 'மற்றவை', '/api/placeholder/100/100', true),
    ('Paper Plate', 'தாள் தட்டு', 'Disposable plate', 'ஒருமுறை பயன்படுத்தக்கூடிய தட்டு', 5.00, 'Miscellaneous', 'மற்றவை', '/api/placeholder/100/100', true),
    ('Tissue Paper', 'துணி தாள்', 'Paper napkins', 'காகித துண்ணல்', 2.00, 'Miscellaneous', 'மற்றவை', '/api/placeholder/100/100', true)
    ON CONFLICT (name) DO NOTHING;

    -- Insert inventory for Tamil products
    INSERT INTO tamil_inventory (product_id, quantity, low_stock_threshold, vendor_id) 
    SELECT 
        id,
        FLOOR(RANDOM() * 50 + 10)::INTEGER, -- Random stock between 10-60
        FLOOR(RANDOM() * 5 + 5)::INTEGER,   -- Random threshold between 5-10
        '1' as vendor_id
    FROM tamil_products
    ON CONFLICT (product_id, vendor_id) DO NOTHING;

    -- Verification queries
    SELECT 'Tamil Products Count' as info, COUNT(*) as count FROM tamil_products WHERE is_active = true;
    SELECT 'Tamil Inventory Count' as info, COUNT(*) as count FROM tamil_inventory WHERE vendor_id = '1';
    SELECT 'Tamil Categories' as info, category_tamil, COUNT(*) as count FROM tamil_products GROUP BY category_tamil;
