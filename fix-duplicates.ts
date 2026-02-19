import { supabase } from './src/lib/supabase';

async function checkAndFixDuplicates() {
  try {
    console.log('Checking for duplicate products...');
    
    // Check for duplicate product IDs
    const { data: duplicateIds, error: idError } = await supabase
      .from('products')
      .select('id, COUNT(*) as count')
      .group('id')
      .having('COUNT(*) > 1');
    
    if (idError) {
      console.error('Error checking duplicate IDs:', idError);
    } else if (duplicateIds && duplicateIds.length > 0) {
      console.log('Found duplicate product IDs:', duplicateIds);
    }
    
    // Check for duplicate product codes
    const { data: duplicateCodes, error: codeError } = await supabase
      .from('products')
      .select('code, COUNT(*) as count')
      .group('code')
      .having('COUNT(*) > 1');
    
    if (codeError) {
      console.error('Error checking duplicate codes:', codeError);
    } else if (duplicateCodes && duplicateCodes.length > 0) {
      console.log('Found duplicate product codes:', duplicateCodes);
    }
    
    // Check for duplicate inventory items
    const { data: duplicateInventory, error: invError } = await supabase
      .from('inventory')
      .select('product_id, vendor_id, COUNT(*) as count')
      .group('product_id, vendor_id')
      .having('COUNT(*) > 1');
    
    if (invError) {
      console.error('Error checking duplicate inventory:', invError);
    } else if (duplicateInventory && duplicateInventory.length > 0) {
      console.log('Found duplicate inventory items:', duplicateInventory);
      
      // Fix duplicate inventory items by keeping only the most recent one
      for (const dup of duplicateInventory) {
        console.log(`Fixing duplicate inventory for product ${dup.product_id}`);
        
        // Get all duplicates, ordered by last_updated desc
        const { data: duplicates } = await supabase
          .from('inventory')
          .select('*')
          .eq('product_id', dup.product_id)
          .eq('vendor_id', dup.vendor_id)
          .order('last_updated', { ascending: false });
        
        if (duplicates && duplicates.length > 1) {
          // Keep the first one (most recent), delete the rest
          const toDelete = duplicates.slice(1);
          for (const item of toDelete) {
            await supabase
              .from('inventory')
              .delete()
              .eq('id', item.id);
            console.log(`Deleted inventory item: ${item.id}`);
          }
        }
      }
    }
    
    console.log('Duplicate check completed!');
    
  } catch (error) {
    console.error('Error in duplicate check:', error);
  }
}

// Run the check
checkAndFixDuplicates();
