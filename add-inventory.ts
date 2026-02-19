import { supabase } from './src/lib/supabase';

// All products that need inventory
const productsToAdd = [
  { id: '1', name: 'Fresh Apples', quantity: 150, lowStockThreshold: 20 },
  { id: '2', name: 'Organic Bananas', quantity: 80, lowStockThreshold: 20 },
  { id: '3', name: 'Whole Milk', quantity: 60, lowStockThreshold: 15 },
  { id: '4', name: 'Sourdough Bread', quantity: 40, lowStockThreshold: 10 },
  { id: '5', name: 'Free-Range Eggs', quantity: 30, lowStockThreshold: 10 },
  { id: '6', name: 'Cheddar Cheese', quantity: 25, lowStockThreshold: 8 },
  { id: '7', name: 'Chicken Breast', quantity: 20, lowStockThreshold: 10 },
  { id: '8', name: 'Tomato Sauce', quantity: 100, lowStockThreshold: 25 },
  { id: '9', name: 'Orange Juice', quantity: 45, lowStockThreshold: 15 },
  { id: '10', name: 'Greek Yogurt', quantity: 35, lowStockThreshold: 12 },
  { id: '11', name: 'Avocados', quantity: 55, lowStockThreshold: 20 },
  { id: '12', name: 'Salmon Fillet', quantity: 15, lowStockThreshold: 8 }
];

async function addInventoryForAllProducts() {
  try {
    console.log('Adding inventory for all products...');
    
    const vendorId = '1'; // Default vendor ID
    const supplierName = 'Default Supplier';
    const supplierContact = '+1 234 567 8900';
    
    for (const product of productsToAdd) {
      console.log(`Adding inventory for ${product.name}...`);
      
      // Check if inventory item already exists
      const { data: existingItem } = await supabase
        .from('inventory')
        .select('id')
        .eq('product_id', product.id)
        .eq('vendor_id', vendorId)
        .single();
      
      if (existingItem) {
        console.log(`Inventory for ${product.name} already exists, updating...`);
        
        // Update existing inventory
        const { error: updateError } = await supabase
          .from('inventory')
          .update({
            quantity: product.quantity,
            low_stock_threshold: product.lowStockThreshold,
            last_updated: new Date().toISOString()
          })
          .eq('product_id', product.id)
          .eq('vendor_id', vendorId);
          
        if (updateError) {
          console.error(`Error updating inventory for ${product.name}:`, updateError);
        } else {
          console.log(`✓ Updated inventory for ${product.name}`);
        }
      } else {
        console.log(`Creating new inventory for ${product.name}...`);
        
        // Create new inventory item
        const { error: insertError } = await supabase
          .from('inventory')
          .insert({
            id: `inv-${product.id}`,
            product_id: product.id,
            vendor_id: vendorId,
            quantity: product.quantity,
            low_stock_threshold: product.lowStockThreshold,
            last_restocked: new Date().toISOString(),
            supplier_name: supplierName,
            supplier_contact: supplierContact
          });
          
        if (insertError) {
          console.error(`Error adding inventory for ${product.name}:`, insertError);
        } else {
          console.log(`✓ Added inventory for ${product.name}`);
        }
      }
    }
    
    console.log('Inventory setup completed!');
    
    // Verify the results
    const { data: inventoryCount } = await supabase
      .from('inventory')
      .select('id')
      .eq('vendor_id', vendorId);
      
    console.log(`Total inventory items: ${inventoryCount?.length || 0}`);
    
  } catch (error) {
    console.error('Error setting up inventory:', error);
  }
}

// Run the function
addInventoryForAllProducts();
