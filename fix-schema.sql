-- Add missing columns that the TypeScript types expect
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS isActive BOOLEAN DEFAULT true;

ALTER TABLE vendors 
ADD COLUMN IF NOT EXISTS isActive BOOLEAN DEFAULT true;

-- Update existing data to use the new column
UPDATE products SET isActive = true WHERE is_active = true;
UPDATE vendors SET isActive = true WHERE is_active = true;
