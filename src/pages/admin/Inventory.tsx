import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Product, InventoryItem } from '@/types';
import { useInventory } from '@/hooks/useInventory';
import { InventoryTable } from '@/components/admin/InventoryTable';
import { Plus, Package, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

// Helper function to get current IST timestamp
const getISTTimestamp = () => {
  const now = new Date();
  // IST is UTC+5:30
  const istOffset = 5.5 * 60 * 60 * 1000; // 5.5 hours in milliseconds
  const istTime = new Date(now.getTime() + istOffset);
  return istTime.toISOString();
};

// Format price in INR
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
};

export default function AdminInventory() {
  const {
    inventory,
    products,
    loading,
    refreshing,
    metrics,
    refresh,
    addProduct,
    addInventoryItem,
    updateInventoryItem,
    updateProduct,
    deleteInventoryItem
  } = useInventory('1');

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newCustomProduct, setNewCustomProduct] = useState({
    id: '',
    name: '',
    price: '',
    category: 'Fruits',
    image: '',
    quantity: 10,
    lowStockThreshold: 5
  });

  const handleAddProduct = async () => {
    if (!newCustomProduct.id || !newCustomProduct.name || !newCustomProduct.price) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      // Create new product first
      const newProduct = {
        id: newCustomProduct.id,
        name: newCustomProduct.name,
        price: parseFloat(newCustomProduct.price),
        category: newCustomProduct.category,
        image: newCustomProduct.image || `https://picsum.photos/seed/${newCustomProduct.id}/200/200.jpg`,
        code: newCustomProduct.id,
        isActive: true
      };

      await addProduct(newProduct);

      // Create inventory item
      await addInventoryItem({
        productId: newCustomProduct.id,
        product: newProduct,
        quantity: newCustomProduct.quantity,
        lowStockThreshold: newCustomProduct.lowStockThreshold,
        lastUpdated: getISTTimestamp()
      });
      
      toast.success(`${newCustomProduct.name} added to inventory`);

      // Reset form
      setNewCustomProduct({
        id: '',
        name: '',
        price: '',
        category: 'Fruits',
        image: '',
        quantity: 10,
        lowStockThreshold: 5
      });
      setIsAddDialogOpen(false);
    } catch (error: any) {
      console.error('Error adding product:', error);
      if (error.message.includes('already exists')) {
        toast.error('A product with this ID already exists');
      } else {
        toast.error('Failed to add product');
      }
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Inventory Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 border rounded-lg bg-muted/20">
                    <p className="text-sm text-muted-foreground">Total Products</p>
                    <p className="text-2xl font-bold">{metrics.totalProducts}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Active products in inventory
                    </p>
                  </div>
                  
                  <div className="p-4 border rounded-lg bg-muted/20">
                    <p className="text-sm text-muted-foreground">Total Stock</p>
                    <p className="text-2xl font-bold">{metrics.totalStock}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Units across {metrics.totalProducts} products
                    </p>
                  </div>
                  
                  <div className="p-4 border rounded-lg bg-muted/20">
                    <p className="text-sm text-muted-foreground">Total Value</p>
                    <p className="text-2xl font-bold">{formatPrice(metrics.totalValue)}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Inventory worth in INR
                    </p>
                  </div>
                  
                  <div className={`p-4 border rounded-lg ${
                    metrics.lowStockCount > 0 ? 'bg-amber-50 border-amber-200' : 'bg-green-50 border-green-200'
                  }`}>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">Low Stock</p>
                      {metrics.lowStockCount > 0 ? (
                        <AlertTriangle className="h-5 w-5 text-amber-500" />
                      ) : (
                        <Package className="h-5 w-5 text-green-500" />
                      )}
                    </div>
                    <p className={`text-2xl font-bold ${
                      metrics.lowStockCount > 0 ? 'text-amber-700' : 'text-green-700'
                    }`}>
                      {metrics.lowStockCount}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {metrics.lowStockCount > 0 ? 'items need restocking' : 'all items well stocked'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Empty state when no products */}
            {products.length === 0 && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Package className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Products in Inventory</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    Start by adding your first product to the inventory system.
                  </p>
                  <Button onClick={() => setIsAddDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> Add Your First Product
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Product Table Section - Use InventoryTable component */}
            <InventoryTable
              inventory={inventory}
              products={products}
              loading={loading}
              refreshing={refreshing}
              onRefresh={refresh}
              readOnly={false}
              vendorId="1"
            />
          </>
        )}

        {/* Add Product Dialog */}
        {isAddDialogOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-full max-w-2xl">
              <h3 className="text-lg font-medium mb-4">Add New Product</h3>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <Label>Product ID</Label>
                  <Input
                    value={newCustomProduct.id}
                    onChange={(e) => setNewCustomProduct(prev => ({ ...prev, id: e.target.value }))}
                    placeholder="Enter product ID"
                  />
                </div>
                <div>
                  <Label>Product Name</Label>
                  <Input
                    value={newCustomProduct.name}
                    onChange={(e) => setNewCustomProduct(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter product name"
                  />
                </div>
                <div>
                  <Label>Price</Label>
                  <Input
                    type="number"
                    value={newCustomProduct.price}
                    onChange={(e) => setNewCustomProduct(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="Enter price"
                  />
                </div>
                <div>
                  <Label>Category</Label>
                  <Select value={newCustomProduct.category} onValueChange={(value) => setNewCustomProduct(prev => ({ ...prev, category: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Fruits">Fruits</SelectItem>
                      <SelectItem value="Vegetables">Vegetables</SelectItem>
                      <SelectItem value="Dairy">Dairy</SelectItem>
                      <SelectItem value="Meat">Meat</SelectItem>
                      <SelectItem value="Bakery">Bakery</SelectItem>
                      <SelectItem value="Beverages">Beverages</SelectItem>
                      <SelectItem value="Snacks">Snacks</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Initial Stock</Label>
                  <Input
                    type="number"
                    value={newCustomProduct.quantity}
                    onChange={(e) => setNewCustomProduct(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                    placeholder="Enter initial stock"
                  />
                </div>
                <div>
                  <Label>Low Stock Threshold</Label>
                  <Input
                    type="number"
                    value={newCustomProduct.lowStockThreshold}
                    onChange={(e) => setNewCustomProduct(prev => ({ ...prev, lowStockThreshold: parseInt(e.target.value) || 0 }))}
                    placeholder="Enter low stock threshold"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddProduct}>
                  Add Product
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
