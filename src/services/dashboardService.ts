import { supabase } from '@/lib/supabase';

export interface DashboardMetrics {
  totalRevenue: number;
  todayRevenue: number;
  totalStockDelivered: number;
  todayStockDelivered: number;
  frequentlySoldProducts: ProductSalesData[];
  lowStockItems: LowStockItem[];
  topCustomers: CustomerData[];
  recentOrders: OrderData[];
  totalOrders: number;
  todayOrders: number;
  averageOrderValue: number;
  categoryPerformance: CategoryData[];
}

export interface ProductSalesData {
  productId: string;
  productName: string;
  totalSold: number;
  totalRevenue: number;
  category: string;
  image?: string;
}

export interface LowStockItem {
  productId: string;
  productName: string;
  currentStock: number;
  lowStockThreshold: number;
  category: string;
}

export interface CustomerData {
  customerName: string;
  customerPhone?: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
}

export interface OrderData {
  id: string;
  billNumber: string;
  customerName: string;
  totalAmount: number;
  paymentMode: string;
  status: string;
  createdAt: string;
}

export interface CategoryData {
  category: string;
  totalSold: number;
  totalRevenue: number;
  percentage: number;
}

export const getDashboardMetrics = async (vendorId: string = '1'): Promise<DashboardMetrics> => {
  try {
    console.log(`Fetching dashboard metrics for vendor: ${vendorId}`);
    
    // Get all bills for this vendor
    const { data: bills, error: billsError } = await supabase
      .from('bills')
      .select('*')
      .eq('vendor_id', vendorId)
      .order('created_at', { ascending: false });

    if (billsError) {
      console.error('Error fetching bills:', billsError);
      throw billsError;
    }

    console.log(`Found ${bills?.length || 0} bills for vendor ${vendorId}`);

    // Get all bill items for analysis (only for this vendor's bills)
    const billIds = bills?.map(bill => bill.id) || [];
    const { data: billItems, error: itemsError } = await supabase
      .from('bill_items')
      .select('*')
      .in('bill_id', billIds);

    if (itemsError) {
      console.error('Error fetching bill items:', itemsError);
      throw itemsError;
    }

    console.log(`Found ${billItems?.length || 0} bill items for vendor ${vendorId}`);

    // Get inventory data for low stock alerts (vendor-specific)
    const { data: inventory, error: inventoryError } = await supabase
      .from('inventory')
      .select(`
        *,
        product:products(*)
      `)
      .eq('vendor_id', vendorId);

    if (inventoryError) {
      console.error('Error fetching inventory:', inventoryError);
      throw inventoryError;
    }

    console.log(`Found ${inventory?.length || 0} inventory items for vendor ${vendorId}`);

    // Get products data
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('*');

    if (productsError) {
      console.error('Error fetching products:', productsError);
      throw productsError;
    }

    // Calculate metrics
    const metrics = calculateMetrics(bills || [], billItems || [], inventory || [], products || []);
    
    return metrics;
  } catch (error) {
    console.error('Error fetching dashboard metrics:', error);
    throw error;
  }
};

const calculateMetrics = (
  bills: any[],
  billItems: any[],
  inventory: any[],
  products: any[]
): DashboardMetrics => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayTimestamp = today.toISOString();

  // Separate today's bills from all bills
  const todayBills = bills.filter(bill => bill.created_at >= todayTimestamp);
  
  // Calculate revenue metrics using database fields
  const totalRevenue = bills.reduce((sum, bill) => sum + (bill.total_amount || 0), 0);
  const todayRevenue = todayBills.reduce((sum, bill) => sum + (bill.total_amount || 0), 0);
  
  console.log(`Revenue calculations - Total: ${totalRevenue}, Today: ${todayRevenue}`);
  console.log(`Bills processed: ${bills.length}, Today's bills: ${todayBills.length}`);

  // Calculate stock delivered metrics using database fields
  const totalStockDelivered = billItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const todayBillIds = new Set(todayBills.map(bill => bill.id));
  const todayBillItems = billItems.filter(item => todayBillIds.has(item.bill_id));
  const todayStockDelivered = todayBillItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
  
  console.log(`Stock delivered calculations - Total: ${totalStockDelivered}, Today: ${todayStockDelivered}`);
  console.log(`Bill items processed: ${billItems.length}, Today's bill items: ${todayBillItems.length}`);

  // Calculate frequently sold products
  const productSales = new Map<string, ProductSalesData>();
  
  billItems.forEach(item => {
    const existing = productSales.get(item.product_id) || {
      productId: item.product_id,
      productName: item.product_name,
      totalSold: 0,
      totalRevenue: 0,
      category: '',
      image: ''
    };
    
    existing.totalSold += item.quantity || 0;
    existing.totalRevenue += (item.total_price || 0);
    productSales.set(item.product_id, existing);
  });

  // Add product details
  products.forEach(product => {
    const sales = productSales.get(product.id);
    if (sales) {
      sales.category = product.category;
      sales.image = product.image;
    }
  });

  const frequentlySoldProducts = Array.from(productSales.values())
    .sort((a, b) => b.totalSold - a.totalSold)
    .slice(0, 10);

  // Calculate low stock items
  const lowStockItems = inventory
    .filter(item => item.quantity <= item.low_stock_threshold)
    .map(item => ({
      productId: item.product_id,
      productName: item.product?.name || 'Unknown',
      currentStock: item.quantity,
      lowStockThreshold: item.low_stock_threshold,
      category: item.product?.category || 'Unknown'
    }));

  // Calculate top customers
  const customerMap = new Map<string, CustomerData>();
  
  bills.forEach(bill => {
    const customerKey = bill.customer_name || 'Walk-in Customer';
    const existing = customerMap.get(customerKey) || {
      customerName: customerKey,
      customerPhone: bill.customer_phone,
      totalOrders: 0,
      totalSpent: 0,
      lastOrderDate: ''
    };
    
    existing.totalOrders += 1;
    existing.totalSpent += bill.total_amount || 0;
    existing.lastOrderDate = bill.created_at;
    customerMap.set(customerKey, existing);
  });

  const topCustomers = Array.from(customerMap.values())
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 10);

  // Recent orders
  const recentOrders = bills
    .slice(0, 10)
    .map(bill => ({
      id: bill.id,
      billNumber: bill.bill_number,
      customerName: bill.customer_name || 'Walk-in Customer',
      totalAmount: bill.total_amount || 0,
      paymentMode: bill.payment_mode,
      status: bill.status,
      createdAt: bill.created_at
    }));

  // Additional metrics
  const totalOrders = bills.length;
  const todayOrders = todayBills.length;
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // Category performance
  const categoryMap = new Map<string, CategoryData>();
  
  billItems.forEach(item => {
    const product = products.find(p => p.id === item.product_id);
    const category = product?.category || 'Unknown';
    
    const existing = categoryMap.get(category) || {
      category,
      totalSold: 0,
      totalRevenue: 0,
      percentage: 0
    };
    
    existing.totalSold += item.quantity || 0;
    existing.totalRevenue += item.total_price || 0;
    categoryMap.set(category, existing);
  });

  const categoryPerformance = Array.from(categoryMap.values())
    .sort((a, b) => b.totalRevenue - a.totalRevenue);

  // Calculate percentages
  const totalCategoryRevenue = categoryPerformance.reduce((sum, cat) => sum + cat.totalRevenue, 0);
  categoryPerformance.forEach(cat => {
    cat.percentage = totalCategoryRevenue > 0 ? (cat.totalRevenue / totalCategoryRevenue) * 100 : 0;
  });

  return {
    totalRevenue,
    todayRevenue,
    totalStockDelivered,
    todayStockDelivered,
    frequentlySoldProducts,
    lowStockItems,
    topCustomers,
    recentOrders,
    totalOrders,
    todayOrders,
    averageOrderValue,
    categoryPerformance
  };
};
