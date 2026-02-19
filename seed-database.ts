import { supabase } from './src/lib/supabase';

// Initial products data
const products = [
  {
    id: '1',
    name: 'Fresh Apples',
    code: 'PRD001',
    price: 2.50,
    image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=200&h=200&fit=crop',
    category: 'Fruits',
    is_active: true
  },
  {
    id: '2',
    name: 'Organic Bananas',
    code: 'PRD002',
    price: 1.80,
    image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=200&h=200&fit=crop',
    category: 'Fruits',
    is_active: true
  },
  {
    id: '3',
    name: 'Whole Milk',
    code: 'PRD003',
    price: 3.00,
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200&h=200&fit=crop',
    category: 'Dairy',
    is_active: true
  },
  {
    id: '4',
    name: 'Sourdough Bread',
    code: 'PRD004',
    price: 4.50,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&h=200&fit=crop',
    category: 'Bakery',
    is_active: true
  },
  {
    id: '5',
    name: 'Free-Range Eggs',
    code: 'PRD005',
    price: 5.20,
    image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=200&h=200&fit=crop',
    category: 'Dairy',
    is_active: true
  },
  {
    id: '6',
    name: 'Cheddar Cheese',
    code: 'PRD006',
    price: 6.00,
    image: 'https://images.unsplash.com/photo-1618164436241-4473940d1f5c?w=200&h=200&fit=crop',
    category: 'Dairy',
    is_active: true
  },
  {
    id: '7',
    name: 'Chicken Breast',
    code: 'PRD007',
    price: 8.50,
    image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200&h=200&fit=crop',
    category: 'Meat',
    is_active: true
  },
  {
    id: '8',
    name: 'Tomato Sauce',
    code: 'PRD008',
    price: 2.80,
    image: 'https://images.unsplash.com/photo-1472476443507-c7a5948772fc?w=200&h=200&fit=crop',
    category: 'Condiments',
    is_active: true
  },
  {
    id: '9',
    name: 'Orange Juice',
    code: 'PRD009',
    price: 4.20,
    image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=200&h=200&fit=crop',
    category: 'Beverages',
    is_active: true
  },
  {
    id: '10',
    name: 'Greek Yogurt',
    code: 'PRD010',
    price: 3.80,
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=200&h=200&fit=crop',
    category: 'Dairy',
    is_active: true
  },
  {
    id: '11',
    name: 'Avocados',
    code: 'PRD011',
    price: 2.20,
    image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=200&h=200&fit=crop',
    category: 'Fruits',
    is_active: true
  },
  {
    id: '12',
    name: 'Salmon Fillet',
    code: 'PRD012',
    price: 12.50,
    image: 'https://images.unsplash.com/photo-1467003900919-a3741d99aeed?w=200&h=200&fit=crop',
    category: 'Seafood',
    is_active: true
  }
];

// Initial vendors data
const vendors = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john@synchrostore.com',
    phone: '+1 234 567 8901',
    is_active: true
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah@synchrostore.com',
    phone: '+1 234 567 8902',
    is_active: true
  },
  {
    id: '3',
    name: 'Mike Wilson',
    email: 'mike@synchrostore.com',
    phone: '+1 234 567 8903',
    is_active: true
  }
];

// Initial inventory data
const inventory = [
  { id: 'inv-1', product_id: '1', vendor_id: '1', quantity: 150, low_stock_threshold: 20 },
  { id: 'inv-2', product_id: '2', vendor_id: '1', quantity: 80, low_stock_threshold: 20 },
  { id: 'inv-3', product_id: '3', vendor_id: '1', quantity: 60, low_stock_threshold: 15 },
  { id: 'inv-4', product_id: '4', vendor_id: '1', quantity: 40, low_stock_threshold: 10 },
  { id: 'inv-5', product_id: '5', vendor_id: '1', quantity: 30, low_stock_threshold: 10 },
  { id: 'inv-6', product_id: '6', vendor_id: '1', quantity: 25, low_stock_threshold: 8 },
  { id: 'inv-7', product_id: '7', vendor_id: '1', quantity: 20, low_stock_threshold: 10 },
  { id: 'inv-8', product_id: '8', vendor_id: '1', quantity: 100, low_stock_threshold: 25 },
  { id: 'inv-9', product_id: '9', vendor_id: '1', quantity: 45, low_stock_threshold: 15 },
  { id: 'inv-10', product_id: '10', vendor_id: '1', quantity: 35, low_stock_threshold: 12 },
  { id: 'inv-11', product_id: '11', vendor_id: '1', quantity: 55, low_stock_threshold: 20 },
  { id: 'inv-12', product_id: '12', vendor_id: '1', quantity: 15, low_stock_threshold: 8 }
];

async function seedDatabase() {
  try {
    console.log('Starting database seeding...');

    // Insert products
    console.log('Inserting products...');
    const { error: productsError } = await supabase
      .from('products')
      .upsert(products, { onConflict: 'id' });

    if (productsError) {
      console.error('Error inserting products:', productsError);
    } else {
      console.log('Products inserted successfully!');
    }

    // Insert vendors
    console.log('Inserting vendors...');
    const { error: vendorsError } = await supabase
      .from('vendors')
      .upsert(vendors, { onConflict: 'id' });

    if (vendorsError) {
      console.error('Error inserting vendors:', vendorsError);
    } else {
      console.log('Vendors inserted successfully!');
    }

    // Insert inventory
    console.log('Inserting inventory...');
    const { error: inventoryError } = await supabase
      .from('inventory')
      .upsert(inventory, { onConflict: 'id' });

    if (inventoryError) {
      console.error('Error inserting inventory:', inventoryError);
    } else {
      console.log('Inventory inserted successfully!');
    }

    console.log('Database seeding completed!');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

// Run the seeding function
seedDatabase();
