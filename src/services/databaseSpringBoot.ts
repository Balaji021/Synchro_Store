// Database Service for Spring Boot Backend
// Updated to work with Spring Boot API instead of direct Supabase

import { productService, inventoryService, type Product, type Inventory } from './springBootApi';

// Get products
export async function getProducts(): Promise<Product[]> {
  try {
    const response = await productService.getAllProducts();
    return response;
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
}

// Get inventory
export async function getInventory(vendorId: string): Promise<Inventory[]> {
  try {
    const response = await inventoryService.getInventoryByVendor(vendorId);
    return response;
  } catch (error) {
    console.error('Error fetching inventory:', error);
    return [];
  }
}

// Update inventory item
export async function updateInventoryItem(
  inventoryId: string, 
  updates: Partial<Inventory>
): Promise<void> {
  try {
    // Use the inventory service to update via Spring Boot API
    if (updates.quantity !== undefined) {
      // Find the inventory item to get productId and vendorId
      const inventoryResponse = await fetch(`http://localhost:8082/api/inventory/vendor/1`);
      const allInventory = await inventoryResponse.json();
      const currentInventory = allInventory.find((item: any) => item.id === inventoryId);
      
      if (currentInventory) {
        // Calculate quantity change and call the update API
        const quantityChange = updates.quantity - currentInventory.quantity;
        console.log(`Updating inventory: ${inventoryId}, quantity change: ${quantityChange}`);
        
        // Call the Spring Boot API to update inventory
        const response = await inventoryService.updateInventory(currentInventory.productId, '1', quantityChange);
        console.log('Inventory update response:', response);
      }
    }
  } catch (error) {
    console.error('Error updating inventory:', error);
    throw error;
  }
}

// Subscribe to inventory changes (placeholder for WebSocket)
export function subscribeToInventory(
  vendorId: string, 
  callback: (payload: any) => void
) {
  // WebSocket implementation for Spring Boot
  console.log('Subscribing to inventory changes for vendor:', vendorId);
  
  // Return a mock subscription object for now
  return {
    unsubscribe: () => {
      console.log('Unsubscribing from inventory changes');
    }
  };
}

// Add product
export async function addProduct(product: Omit<Product, 'id'>): Promise<Product> {
  try {
    // Implementation depends on Spring Boot API design
    console.log('Adding product:', product);
    throw new Error('Not implemented yet - depends on Spring Boot API');
  } catch (error) {
    console.error('Error adding product:', error);
    throw error;
  }
}

// Add inventory item
export async function addInventoryItem(
  inventory: Omit<Inventory, 'id' | 'lastUpdated'>
): Promise<Inventory> {
  try {
    // Implementation depends on Spring Boot API design
    console.log('Adding inventory item:', inventory);
    throw new Error('Not implemented yet - depends on Spring Boot API');
  } catch (error) {
    console.error('Error adding inventory item:', error);
    throw error;
  }
}
