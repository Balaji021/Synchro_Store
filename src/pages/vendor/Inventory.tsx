import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { InventoryTable } from '@/components/admin/InventoryTable';
import { InventoryItem, Product } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, DollarSign, TrendingUp, Boxes } from 'lucide-react';
import { getInventory, getProducts } from '@/services/database';

// Format price in INR
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
};

export default function VendorInventory() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Load vendor-specific inventory and products from database
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        // For now, use vendor ID '1' as default. In a real app, this would come from auth context
        const vendorId = '1';
        
        const [inventoryData, productsData] = await Promise.all([
          getInventory(vendorId), // Get inventory for this vendor
          getProducts() // Get all products
        ]);
        
        setInventory(inventoryData);
        setProducts(productsData);
      } catch (error) {
        console.error('Error loading vendor inventory:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Filter products that are in this vendor's inventory and are active
  const vendorProducts = products.filter(product => {
    const inventoryItem = inventory.find(item => item.productId === product.id);
    return product.isActive && inventoryItem;
  });

  // Calculate vendor-specific metrics
  const totalProducts = vendorProducts.length;
  const totalStock = vendorProducts.reduce((sum, product) => {
    const inventoryItem = inventory.find(item => item.productId === product.id);
    return sum + (inventoryItem?.quantity || 0);
  }, 0);
  const totalValue = vendorProducts.reduce((sum, product) => {
    const inventoryItem = inventory.find(item => item.productId === product.id);
    return sum + (product.price * (inventoryItem?.quantity || 0));
  }, 0);
  const lowStockCount = vendorProducts.filter(product => {
    const inventoryItem = inventory.find(item => item.productId === product.id);
    return inventoryItem && inventoryItem.quantity <= inventoryItem.lowStockThreshold;
  }).length;

  if (loading) {
    return (
      <DashboardLayout title="Inventory Management">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  const handleUpdateStock = (id: string, quantity: number, price?: number) => {
    // This would update the database in a real implementation
    console.log('Update stock:', id, quantity, price);
  };

  const handleAddProduct = (newItem: Omit<InventoryItem, 'id' | 'lastUpdated'>) => {
    // This would update the database in a real implementation
    console.log('Add product:', newItem);
  };

  const handleDeleteProduct = (id: string) => {
    // This would update the database in a real implementation
    console.log('Delete product:', id);
  };

  return (
    <DashboardLayout title="Inventory Management">
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalProducts}</div>
              <p className="text-xs text-muted-foreground">
                Available products for this vendor
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Stock</CardTitle>
              <Boxes className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalStock}</div>
              <p className="text-xs text-muted-foreground">
                Units across vendor products
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatPrice(totalValue)}</div>
              <p className="text-xs text-muted-foreground">
                Vendor inventory value in INR
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{lowStockCount}</div>
              <p className="text-xs text-muted-foreground">
                Items need restocking
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Inventory Table - Pass vendorId to filter vendor-specific inventory */}
        <InventoryTable 
          vendorId="1" // Hardcoded for now, should come from auth context
          readOnly={false}
        />
      </div>
    </DashboardLayout>
  );
}
