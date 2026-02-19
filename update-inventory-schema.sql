-- Add missing columns to inventory table for comprehensive inventory management

-- Add reorder level column
ALTER TABLE inventory 
ADD COLUMN IF NOT EXISTS reorder_level INTEGER DEFAULT 10;

-- Add location/storage column  
ALTER TABLE inventory
ADD COLUMN IF NOT EXISTS location VARCHAR(100) DEFAULT 'Main Warehouse';

-- Add vendor reference (if not already exists)
ALTER TABLE inventory
ADD COLUMN IF NOT EXISTS vendor_id VARCHAR(50) REFERENCES vendors(id);

-- Add status column
ALTER TABLE inventory
ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'discontinued'));

-- Add last restocked date
ALTER TABLE inventory
ADD COLUMN IF NOT EXISTS last_restocked TIMESTAMP;

-- Add supplier information
ALTER TABLE inventory
ADD COLUMN IF NOT EXISTS supplier_name VARCHAR(100);
ALTER TABLE inventory
ADD COLUMN IF NOT EXISTS supplier_contact VARCHAR(50);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_inventory_vendor_id ON inventory(vendor_id);
CREATE INDEX IF NOT EXISTS idx_inventory_status ON inventory(status);
CREATE INDEX IF NOT EXISTS idx_inventory_location ON inventory(location);

-- Update existing records with default values
UPDATE inventory 
SET reorder_level = 10, 
    location = 'Main Warehouse',
    status = 'active',
    last_restocked = NOW()
WHERE reorder_level IS NULL OR location IS NULL OR status IS NULL OR last_restocked IS NULL;
