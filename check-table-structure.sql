-- Check the current structure of the inventory table
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'inventory' 
ORDER BY ordinal_position;
