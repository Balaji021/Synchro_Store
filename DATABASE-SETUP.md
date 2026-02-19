# Database Setup Instructions

This guide will help you set up the initial database with products, vendors, and inventory data for your grocery billing system.

## Prerequisites

1. Make sure you have your Supabase project set up and configured
2. Your `.env.local` file should contain the Supabase URL and anon key:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

## Option 1: Using SQL Script (Recommended)

1. **Run the SQL script in your Supabase dashboard:**
   - Go to your Supabase dashboard
   - Navigate to the SQL Editor
   - Copy and paste the contents of `setup-products.sql`
   - Run the script to create tables and insert initial data

2. **What this script does:**
   - Creates `products`, `vendors`, and `inventory` tables
   - Sets up Row Level Security (RLS) policies
   - Creates performance indexes
   - Inserts 12 sample products across different categories
   - Inserts 3 sample vendors
   - Sets up initial inventory quantities

## Option 2: Using TypeScript Seed Script

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the seed script:**
   ```bash
   npm run seed
   ```

3. **What this script does:**
   - Connects to your Supabase database
   - Inserts the same data as the SQL script
   - Uses upsert to avoid duplicates

## Initial Data Included

### Products (12 items):
- Fresh Apples - $2.50
- Organic Bananas - $1.80
- Whole Milk - $3.00
- Sourdough Bread - $4.50
- Free-Range Eggs - $5.20
- Cheddar Cheese - $6.00
- Chicken Breast - $8.50
- Tomato Sauce - $2.80
- Orange Juice - $4.20
- Greek Yogurt - $3.80
- Avocados - $2.20
- Salmon Fillet - $12.50

### Categories:
- Fruits
- Dairy
- Bakery
- Meat
- Condiments
- Beverages
- Seafood

### Vendors:
- John Smith
- Sarah Johnson
- Mike Wilson

### Inventory:
- Each product has initial stock quantities
- Low stock thresholds are set for inventory management

## Verification

After running either setup method, you should be able to:

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Navigate to the billing page and see the products displayed
3. Check the inventory page to see stock levels
4. Create bills using the available products

## Troubleshooting

- If you get connection errors, verify your Supabase credentials in `.env.local`
- If products don't appear, check that the tables were created correctly in Supabase
- Make sure Row Level Security policies allow access to the data

## Adding More Products

To add more products later, you can:

1. Use the admin interface in the app
2. Add directly via SQL:
   ```sql
   INSERT INTO products (id, name, code, price, image, category, is_active)
   VALUES ('13', 'New Product', 'PRD013', 9.99, 'image_url', 'Category', true);
   ```
3. Update the seed script and run it again
