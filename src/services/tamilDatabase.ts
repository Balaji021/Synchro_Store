import { supabase } from '@/lib/supabase';

// Tamil product interfaces
export interface TamilProduct {
  id: string;
  name: string;
  nameTamil: string;
  description?: string;
  descriptionTamil?: string;
  price: number;
  category: string;
  categoryTamil: string;
  image: string;
  isActive: boolean;
  created_at: string;
}

export interface TamilInventoryItem {
  id: string;
  productId: string;
  quantity: number;
  lowStockThreshold: number;
  vendorId: string;
  lastUpdated: string;
  product?: TamilProduct;
}

// Get Tamil products
export async function getTamilProducts(): Promise<TamilProduct[]> {
  try {
    const { data, error } = await supabase
      .from('tamil_products')
      .select('*')
      .eq('is_active', true)
      .order('name');

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching Tamil products:', error);
    return [];
  }
}

// Get Tamil inventory
export async function getTamilInventory(vendorId: string): Promise<TamilInventoryItem[]> {
  try {
    const { data, error } = await supabase
      .from('tamil_inventory')
      .select(`
        *,
        product:tamil_products(*)
      `)
      .eq('vendor_id', vendorId)
      .order('last_updated', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching Tamil inventory:', error);
    return [];
  }
}

// Update Tamil inventory item
export async function updateTamilInventoryItem(
  inventoryId: string, 
  updates: Partial<TamilInventoryItem>
): Promise<void> {
  try {
    const { error } = await supabase
      .from('tamil_inventory')
      .update({
        ...updates,
        last_updated: new Date().toISOString()
      })
      .eq('id', inventoryId);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating Tamil inventory:', error);
    throw error;
  }
}

// Subscribe to Tamil inventory changes
export function subscribeToTamilInventory(
  vendorId: string, 
  callback: (payload: any) => void
) {
  const subscription = supabase
    .channel('tamil_inventory_changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'tamil_inventory',
        filter: `vendor_id=eq.${vendorId}`
      },
      callback
    )
    .subscribe();

  return subscription;
}

// Add Tamil product
export async function addTamilProduct(product: Omit<TamilProduct, 'id' | 'created_at'>): Promise<TamilProduct> {
  try {
    const { data, error } = await supabase
      .from('tamil_products')
      .insert({
        ...product,
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error adding Tamil product:', error);
    throw error;
  }
}

// Add Tamil inventory item
export async function addTamilInventoryItem(
  inventory: Omit<TamilInventoryItem, 'id' | 'lastUpdated'>
): Promise<TamilInventoryItem> {
  try {
    const { data, error } = await supabase
      .from('tamil_inventory')
      .insert({
        ...inventory,
        last_updated: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error adding Tamil inventory item:', error);
    throw error;
  }
}
