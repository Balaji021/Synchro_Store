import { supabase } from '@/lib/supabase'
import { Product, InventoryItem, Vendor, Bill, BillItem } from '@/types'

// Helper function to get current IST timestamp
const getISTTimestamp = () => {
  const now = new Date();
  // IST is UTC+5:30
  const istOffset = 5.5 * 60 * 60 * 1000; // 5.5 hours in milliseconds
  const istTime = new Date(now.getTime() + istOffset);
  return istTime.toISOString();
};

// Products
export const getProducts = async () => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('name')

  if (error) throw error

  // Map database fields to TypeScript interface
  return data.map(item => ({
    ...item,
    isActive: item.is_active,
    measurementType: item.measurement_type || 'UNIT' // Default to UNIT if not set
  })) as Product[]
}

// Check if product ID or code already exists
export const checkProductExists = async (id: string, code: string) => {
  const { data, error } = await supabase
    .from('products')
    .select('id, code')
    .or(`id.eq.${id},code.eq.${code}`)
    .limit(1)

  if (error) throw error
  return data.length > 0
}

export const addProduct = async (product: Omit<Product, 'created_at' | 'updated_at'>) => {
  // Check if product already exists
  const exists = await checkProductExists(product.id, product.code)
  if (exists) {
    throw new Error(`Product with ID '${product.id}' or code '${product.code}' already exists`)
  }

  // Map TypeScript interface to database fields (exclude isActive, use is_active)
  const dbProduct = {
    id: product.id,
    name: product.name,
    code: product.code,
    price: product.price,
    image: product.image,
    category: product.category,
    is_active: product.isActive
  }

  const { data, error } = await supabase
    .from('products')
    .insert(dbProduct)
    .select()
    .single()

  if (error) {
    // Handle duplicate key error specifically
    if (error.code === '23505' || error.message.includes('duplicate key')) {
      throw new Error(`Product with ID '${product.id}' or code '${product.code}' already exists`)
    }
    throw error
  }

  // Map database response back to TypeScript interface
  return {
    ...data,
    isActive: data.is_active
  } as Product
}

export const updateProduct = async (id: string, updates: Partial<Product>) => {
  const { data, error } = await supabase
    .from('products')
    .update({ ...updates, updated_at: getISTTimestamp() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as Product
}

export const deleteProduct = async (id: string) => {
  // First, delete all inventory items for this product
  await supabase
    .from('inventory')
    .delete()
    .eq('product_id', id)

  // Then delete the product
  const { data, error } = await supabase
    .from('products')
    .update({
      is_active: false,
      updated_at: getISTTimestamp()
    })
    .eq('id', id);

  if (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
}

// Inventory
export const getInventory = async (vendorId?: string) => {
  let query = supabase
    .from('inventory')
    .select(`
      *,
      product:products(*)
    `)

  if (vendorId) {
    query = query.eq('vendor_id', vendorId)
  }

  const { data, error } = await query.order('last_updated', { ascending: false })

  if (error) throw error

  // Map database fields to TypeScript interface
  return data.map(item => ({
    ...item,
    productId: item.product_id,
    lastUpdated: item.last_updated,
    lowStockThreshold: item.low_stock_threshold,
    reorderLevel: item.reorder_level,
    location: item.location,
    status: item.status,
    lastRestocked: item.last_restocked,
    supplierName: item.supplier_name,
    supplierContact: item.supplier_contact,
    vendorId: item.vendor_id
  })) as InventoryItem[]
}

export const getInventoryItemByProductId = async (productId: string, vendorId: string = '1') => {
  const { data, error } = await supabase
    .from('inventory')
    .select(`
      *,
      product:products(*)
    `)
    .eq('product_id', productId)
    .eq('vendor_id', vendorId)
    .single()

  if (error) throw error

  return {
    ...data,
    productId: data.product_id,
    lastUpdated: data.last_updated,
    lowStockThreshold: data.low_stock_threshold,
    reorderLevel: data.reorder_level,
    location: data.location,
    status: data.status,
    lastRestocked: data.last_restocked,
    supplierName: data.supplier_name,
    supplierContact: data.supplier_contact,
    vendorId: data.vendor_id
  } as InventoryItem
}

// Check if inventory item already exists for a product
export const checkInventoryItemExists = async (productId: string, vendorId: string = '1') => {
  const { data, error } = await supabase
    .from('inventory')
    .select('id')
    .eq('product_id', productId)
    .eq('vendor_id', vendorId)
    .limit(1)

  if (error) throw error
  return data.length > 0
}

export const addInventoryItem = async (item: Omit<InventoryItem, 'id' | 'lastUpdated'>) => {
  // Check if inventory item already exists
  const exists = await checkInventoryItemExists(item.productId, '1')
  if (exists) {
    throw new Error(`Inventory item for product '${item.productId}' already exists`)
  }

  // Map TypeScript interface to database fields
  const dbItem = {
    id: `inv-${item.productId}-${Date.now()}`, // Generate unique ID
    product_id: item.productId,
    vendor_id: item.vendorId || '1', // Default vendor for now
    quantity: item.quantity,
    low_stock_threshold: item.lowStockThreshold,
    last_restocked: getISTTimestamp(),
    supplier_name: item.supplierName,
    supplier_contact: item.supplierContact
  }

  const { data, error } = await supabase
    .from('inventory')
    .insert(dbItem)
    .select(`
      *,
      product:products(*)
    `)
    .single()

  if (error) {
    // Handle duplicate key error specifically
    if (error.code === '23505' || error.message.includes('duplicate key')) {
      throw new Error(`Inventory item for product '${item.productId}' already exists`)
    }
    throw error
  }

  // Map database response back to TypeScript interface
  return {
    ...data,
    productId: data.product_id,
    lastUpdated: data.last_updated,
    lowStockThreshold: data.low_stock_threshold
  } as InventoryItem
}

export const updateInventoryItem = async (id: string, updates: Partial<InventoryItem>) => {
  // Map TypeScript interface to database fields
  const dbUpdates: any = {
    last_updated: getISTTimestamp()
  }

  if (updates.quantity !== undefined) dbUpdates.quantity = updates.quantity
  if (updates.lowStockThreshold !== undefined) dbUpdates.low_stock_threshold = updates.lowStockThreshold

  const { data, error } = await supabase
    .from('inventory')
    .update(dbUpdates)
    .eq('id', id)
    .select(`
      *,
      product:products(*)
    `)
    .single()

  if (error) throw error

  // Map database response back to TypeScript interface
  return {
    ...data,
    productId: data.product_id,
    lastUpdated: data.last_updated,
    lowStockThreshold: data.low_stock_threshold
  } as InventoryItem
}

export const deleteInventoryItem = async (id: string) => {
  const { error } = await supabase
    .from('inventory')
    .delete()
    .eq('id', id)

  if (error) throw error
}

// Vendors
export const getVendors = async () => {
  const { data, error } = await supabase
    .from('vendors')
    .select('*')
    .eq('is_active', true)
    .order('name')

  if (error) throw error
  return data as Vendor[]
}

// Real-time subscriptions
export const subscribeToInventory = (vendorId: string, callback: (payload: any) => void) => {
  return supabase
    .channel('inventory-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'inventory',
        filter: vendorId ? `vendor_id=eq.${vendorId}` : undefined
      },
      callback
    )
    .subscribe()
}

export const subscribeToProducts = (callback: (payload: any) => void) => {
  return supabase
    .channel('product-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'products'
      },
      callback
    )
    .subscribe()
}

// Bills
export const createBill = async (bill: Omit<Bill, 'id' | 'createdAt' | 'updatedAt'> & { items: Omit<BillItem, 'id' | 'billId' | 'createdAt'>[] }) => {
  console.log('createBill called with:', bill);

  // First create the bill
  const { data: billData, error: billError } = await supabase
    .from('bills')
    .insert({
      id: `bill-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Generate unique ID
      vendor_id: bill.vendorId,
      bill_number: bill.billNumber,
      total_amount: bill.totalAmount,
      payment_mode: bill.paymentMode,
      status: bill.status,
      customer_name: bill.customerName,
      customer_phone: bill.customerPhone,
      notes: bill.notes,
    })
    .select()
    .single()

  if (billError) {
    console.error('Bill creation error:', billError);
    throw billError
  }

  console.log('Bill created successfully:', billData);

  // Then create the bill items
  const billItems = bill.items.map(item => ({
    id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Generate unique ID for each item
    bill_id: billData.id,
    product_id: item.productId,
    product_name: item.productName,
    product_price: item.productPrice,
    quantity: item.quantity,
    total_price: item.totalPrice,
  }))

  console.log('Creating bill items:', billItems);

  const { data: itemsData, error: itemsError } = await supabase
    .from('bill_items')
    .insert(billItems)
    .select()

  if (itemsError) {
    console.error('Bill items creation error:', itemsError);
    throw itemsError
  }

  console.log('Bill items created successfully:', itemsData);

  return {
    ...billData,
    items: itemsData
  } as Bill
}

export const getBills = async (vendorId?: string) => {
  let query = supabase
    .from('bills')
    .select(`
      *,
      bill_items (*)
    `)
    .order('created_at', { ascending: false })

  if (vendorId) {
    query = query.eq('vendor_id', vendorId)
  }

  const { data, error } = await query

  if (error) throw error

  // Map database fields to TypeScript interface
  return data.map(bill => ({
    ...bill,
    vendorId: bill.vendor_id,
    billNumber: bill.bill_number,
    totalAmount: bill.total_amount,
    paymentMode: bill.payment_mode,
    customerName: bill.customer_name,
    customerPhone: bill.customer_phone,
    createdAt: bill.created_at,
    updatedAt: bill.updated_at,
    items: bill.bill_items.map((item: any) => ({
      ...item,
      billId: item.bill_id,
      productId: item.product_id,
      productName: item.product_name,
      productPrice: item.product_price,
      totalPrice: item.total_price,
      createdAt: item.created_at
    }))
  })) as Bill[]
}

export const updateBill = async (id: string, updates: Partial<Bill>) => {
  const { data, error } = await supabase
    .from('bills')
    .update({
      ...updates,
      updated_at: getISTTimestamp()
    })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error

  return data as Bill
}

export const deleteBill = async (id: string) => {
  const { error } = await supabase
    .from('bills')
    .delete()
    .eq('id', id)

  if (error) throw error
}

export const subscribeToBills = (vendorId: string, callback: (payload: any) => void) => {
  return supabase
    .channel('bill-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'bills',
        filter: vendorId ? `vendor_id=eq.${vendorId}` : undefined
      },
      callback
    )
    .subscribe()
}
