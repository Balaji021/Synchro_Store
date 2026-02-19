-- Update some products to have WEIGHT measurement type
-- This will make "/kg" suffix appear

-- Update vegetables to be weight-based (excluding processed veg items)
UPDATE products 
SET measurement_type = 'WEIGHT' 
WHERE name ILIKE ANY('%tomato%', '%onion%', '%potato%', '%carrot%', '%cabbage%', '%cauliflower%', '%beans%', '%pepper%')
AND name NOT ILIKE ANY('%soup%', '%sauce%', '%pickl%', '%frozen%');

-- Update fruits to be weight-based (excluding processed fruit items)
UPDATE products 
SET measurement_type = 'WEIGHT' 
WHERE name ILIKE ANY('%apple%', '%banana%', '%orange%', '%mango%', '%grape%', '%pineapple%', '%papaya%')
AND name NOT ILIKE ANY('%juice%', '%jam%', '%canned%', '%dried%');

-- Update meat to be weight-based (excluding processed meat items)
UPDATE products 
SET measurement_type = 'WEIGHT' 
WHERE name ILIKE ANY('%chicken%', '%mutton%', '%beef%', '%pork%', '%fish%', '%lamb%')
AND name NOT ILIKE ANY('%sausage%', '%nugget%', '%frozen%', '%canned%', '%processed%');

-- Keep dairy products as unit-based (butter, cheese, milk, cream, yogurt, ghee)
UPDATE products 
SET measurement_type = 'UNIT' 
WHERE name ILIKE ANY('%butter%', '%cheese%', '%milk%', '%cream%', '%yogurt%', '%ghee%', '%paneer%');

-- Keep packaged items as unit-based
UPDATE products 
SET measurement_type = 'UNIT' 
WHERE name ILIKE ANY('%packet%', '%bottle%', '%can%', '%tin%', '%jar%', '%box%', '%carton%');

-- Keep eggs as unit-based
UPDATE products 
SET measurement_type = 'UNIT' 
WHERE name ILIKE ANY('%egg%');

-- For any other products, default to UNIT
UPDATE products 
SET measurement_type = 'UNIT' 
WHERE measurement_type IS NULL;

-- Verify updates
SELECT id, name, measurement_type FROM products ORDER BY name;
