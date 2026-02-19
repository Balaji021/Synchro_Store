import { useState, useEffect, useMemo } from 'react';
import { InventoryItem, Product } from '@/types';
import { getProducts, addProduct, getInventory, addInventoryItem, updateInventoryItem, updateProduct, deleteInventoryItem, subscribeToInventory, subscribeToProducts } from '@/services/database';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Edit, AlertTriangle, Trash2, Plus, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface InventoryTableProps {
  inventory?: InventoryItem[];
  products?: Product[];
  loading?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  readOnly?: boolean;
  vendorId?: string;
}

// Format price in INR
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
};

// Helper function to determine unit type based on product
const getUnitType = (product: Product) => {
  const name = product.name.toLowerCase();
  const category = product.category?.toLowerCase() || '';
  
  // Check if it's a weight-based product
  const isWeightProduct = (
    name.includes('tomato') || name.includes('onion') || name.includes('potato') ||
    name.includes('carrot') || name.includes('cabbage') || name.includes('cauliflower') ||
    name.includes('beans') || name.includes('pepper') || name.includes('apple') ||
    name.includes('banana') || name.includes('orange') || name.includes('mango') ||
    name.includes('grape') || name.includes('pineapple') || name.includes('papaya') ||
    name.includes('chicken') || name.includes('mutton') || name.includes('beef') ||
    name.includes('fish') || name.includes('meat') || name.includes('lamb')
  );
  
  const isDairyProduct = (
    name.includes('butter') || name.includes('cheese') || name.includes('milk') ||
    name.includes('cream') || name.includes('yogurt') || name.includes('ghee') ||
    name.includes('paneer')
  );
  
  if (isWeightProduct && !isDairyProduct) {
    return 'kg';
  }
  
  return 'units';
};

export function InventoryTable({ 
  inventory: externalInventory, 
  products: externalProducts, 
  loading: externalLoading, 
  refreshing: externalRefreshing, 
  onRefresh: externalOnRefresh,
  readOnly = false, 
  vendorId = '1' 
}: InventoryTableProps) {
  // Use external data if provided, otherwise fall back to internal state
  const [internalInventory, setInternalInventory] = useState<InventoryItem[]>([]);
  const [internalProducts, setInternalProducts] = useState<Product[]>([]);
  const [internalLoading, setInternalLoading] = useState(true);
  const [internalRefreshing, setInternalRefreshing] = useState(false);
  
  const inventory = externalInventory || internalInventory;
  const products = externalProducts || internalProducts;
  const loading = externalLoading !== undefined ? externalLoading : internalLoading;
  const refreshing = externalRefreshing !== undefined ? externalRefreshing : internalRefreshing;
  const onRefresh = externalOnRefresh || (() => {});
  const [searchQuery, setSearchQuery] = useState('');
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [newQuantity, setNewQuantity] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newImage, setNewImage] = useState('');
  const [newProductName, setNewProductName] = useState('');
  const [newLowStockThreshold, setNewLowStockThreshold] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newProduct, setNewProduct] = useState<Omit<InventoryItem, 'id' | 'lastUpdated'> | null>(null);
  const [newCustomProduct, setNewCustomProduct] = useState({
    id: '',
    name: '',
    price: '',
    category: 'Fruits',
    image: '',
    quantity: 10,
    lowStockThreshold: 5
  });

  // Only use internal logic if external data is not provided
  const shouldUseInternalLogic = !externalInventory || !externalProducts;

  // Load data and set up real-time subscriptions (only if using internal logic)
  useEffect(() => {
    if (!shouldUseInternalLogic) return;
    
    const loadData = async () => {
      try {
        setInternalLoading(true);
        const [productsData, inventoryData] = await Promise.all([
          getProducts(),
          getInventory(vendorId),
        ]);
        
        // Ensure inventory items have complete product data
        const inventoryWithProducts = inventoryData.map(item => ({
          ...item,
          product: productsData.find(p => p.id === item.productId) || item.product
        }));
        
        setInternalProducts(productsData);
        setInternalInventory(inventoryWithProducts);
      } catch (error) {
        console.error('Error loading data:', error);
        toast.error('Failed to load inventory data');
      } finally {
        setInternalLoading(false);
      }
    };

    loadData();

    // Set up real-time subscriptions (only if using internal logic)
    const inventorySubscription = subscribeToInventory(vendorId, (payload) => {
      if (payload.eventType === 'INSERT') {
        setInternalInventory(prev => [payload.new, ...prev]);
      } else if (payload.eventType === 'UPDATE') {
        setInternalInventory(prev => prev.map(item =>
          item.id === payload.new.id ? payload.new : item
        ));
      } else if (payload.eventType === 'DELETE') {
        setInternalInventory(prev => prev.filter(item => item.id !== payload.old.id));
      }
    });

    const productSubscription = subscribeToProducts((payload) => {
      if (payload.eventType === 'INSERT') {
        setInternalProducts(prev => [payload.new, ...prev]);
        // Also update inventory items with the new product
        setInternalInventory(prev => prev.map(item =>
          item.productId === payload.new.id
            ? { ...item, product: payload.new }
            : item
        ));
      } else if (payload.eventType === 'UPDATE') {
        setInternalProducts(prev => prev.map(product =>
          product.id === payload.new.id ? payload.new : product
        ));
        // Also update inventory items with the updated product
        setInternalInventory(prev => prev.map(item =>
          item.productId === payload.new.id
            ? { ...item, product: payload.new }
            : item
        ));
      } else if (payload.eventType === 'DELETE') {
        setInternalProducts(prev => prev.filter(product => product.id !== payload.old.id));
        setInternalInventory(prev => prev.filter(item => item.productId !== payload.old.id));
      }
    });

    return () => {
      inventorySubscription?.unsubscribe();
      productSubscription?.unsubscribe();
    };
  }, [vendorId, shouldUseInternalLogic]);

  const filteredInventory = inventory.filter((item) =>
    item.product?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const lowStockItems = inventory.filter(
    (item) => item.quantity <= item.lowStockThreshold
  );

  // Calculate total inventory value
  const totalInventoryValue = useMemo(() => {
    return inventory.reduce((total, item) => {
      if (!item.product || !item.product.price) {
        return total;
      }
      return total + (item.product.price * item.quantity);
    }, 0);
  }, [inventory]);

  const handleRefresh = async () => {
    if (!shouldUseInternalLogic) {
      onRefresh();
      return;
    }
    
    setInternalRefreshing(true);
    try {
      const [productsData, inventoryData] = await Promise.all([
        getProducts(),
        getInventory(vendorId || '1')
      ]);
      
      // Ensure inventory items have complete product data
      const inventoryWithProducts = inventoryData.map(item => ({
        ...item,
        product: productsData.find(p => p.id === item.productId) || item.product
      }));
      
      setInternalProducts(productsData);
      setInternalInventory(inventoryWithProducts);
      toast.success('Data refreshed successfully');
    } catch (error) {
      console.error('Error refreshing data:', error);
      toast.error('Failed to refresh data');
    } finally {
      setInternalRefreshing(false);
    }
  };

  const handleUpdateStock = async () => {
    if (!editingItem || !newQuantity) return;
    
    try {
      const updatedPrice = newPrice ? parseFloat(newPrice) : undefined;
      const updatedLowStockThreshold = newLowStockThreshold ? parseInt(newLowStockThreshold) : undefined;
      
      // Update inventory quantity and low stock threshold
      await updateInventoryItem(editingItem.id, {
        quantity: parseInt(newQuantity),
        ...(updatedLowStockThreshold && { lowStockThreshold: updatedLowStockThreshold }),
        ...(updatedPrice && { product: { ...editingItem.product, price: updatedPrice } })
      });
      
      // Update product name, price and image if provided
      const productUpdates: any = {};
      if (newProductName && newProductName !== editingItem.product.name) {
        productUpdates.name = newProductName;
      }
      if (updatedPrice) productUpdates.price = updatedPrice;
      if (newImage && newImage !== editingItem.product.image) productUpdates.image = newImage;
      
      if (Object.keys(productUpdates).length > 0) {
        await updateProduct(editingItem.product.id, productUpdates);
      }
      
      toast.success(`Stock updated for ${editingItem.product.name}`);
      setEditingItem(null);
      setNewQuantity('');
      setNewPrice('');
      setNewImage('');
      setNewProductName('');
      setNewLowStockThreshold('');
    } catch (error) {
      console.error('Error updating stock:', error);
      toast.error('Failed to update stock');
    }
  };

  const handleDelete = async (id: string, productName: string) => {
    try {
      await deleteInventoryItem(id);
      
      // Immediately update local state to ensure UI updates
      if (shouldUseInternalLogic) {
        setInternalInventory(prev => prev.filter(item => item.id !== id));
      }
      
      toast.success(`${productName} removed from inventory`);
    } catch (error) {
      console.error('Error deleting item:', error);
      toast.error('Failed to delete item');
    }
  };

  const handleAddProduct = async () => {
    if (!newCustomProduct.id || !newCustomProduct.name || !newCustomProduct.price) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    try {
      // Create new product first
      const newProduct: Product = {
        id: newCustomProduct.id,
        name: newCustomProduct.name,
        price: parseFloat(newCustomProduct.price),
        category: newCustomProduct.category,
        image: newCustomProduct.image || `https://picsum.photos/seed/${newCustomProduct.id}/200/200.jpg`,
        code: newCustomProduct.id,
        isActive: true
      };
      
      await addProduct(newProduct);
      
      // Create inventory item with complete product data
      const inventoryItem = {
        productId: newCustomProduct.id,
        product: newProduct, // Ensure complete product object is included
        quantity: newCustomProduct.quantity,
        lowStockThreshold: newCustomProduct.lowStockThreshold
      };
      
      await addInventoryItem(inventoryItem);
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
      // Show more specific error message
      if (error.message.includes('already exists')) {
        toast.error('A product with this ID already exists');
      } else {
        toast.error('Failed to add product');
      }
    }
  };

  return (
    <div className="space-y-6">
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <>
          {lowStockItems.length > 0 && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
              <div>
                <h4 className="font-medium text-destructive">Low Stock Alert</h4>
                <p className="text-sm text-muted-foreground">
                  {lowStockItems.length} item(s) are running low on stock
                </p>
              </div>
            </div>
          )}

      <div className="bg-card rounded-lg border border-border">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">Inventory Management</h2>
              <p className="text-sm text-muted-foreground">
                {readOnly ? 'View current stock levels' : 'Manage your stock levels'}
              </p>
            </div>
            <div className="flex gap-3">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Total Inventory Value</p>
                <p className="text-xl font-bold text-primary">
                  {formatPrice(totalInventoryValue)}
                </p>
              </div>
              {!readOnly && (
                <Button onClick={() => setIsAddDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product
                </Button>
              )}
              <Button 
                variant="outline" 
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </Button>
              <Input
                placeholder="Search inventory..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
            </div>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product ID</TableHead>
              <TableHead>Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>Low Stock Threshold</TableHead>
              <TableHead>Last Updated</TableHead>
              {!readOnly && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredInventory.map((item) => {
              const isLowStock = item.quantity <= item.lowStockThreshold;
              
              if (!item.product) return null;
              
              return (
                <TableRow key={item.id}>
                  <TableCell className="font-mono text-xs">{item.productId}</TableCell>
                  <TableCell>
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                  </TableCell>
                  <TableCell className="font-medium">{item.product.name}</TableCell>
                  <TableCell>
                    <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                      {item.product.category}
                    </span>
                  </TableCell>
                  <TableCell>{formatPrice(item.product.price)}</TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        'px-2 py-1 rounded text-xs',
                        isLowStock ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                      )}
                    >
                      {item.quantity} {getUnitType(item.product)}
                    </span>
                  </TableCell>
                  <TableCell className="font-medium">
                    {formatPrice(item.product.price * item.quantity)}
                  </TableCell>
                  <TableCell className="text-center">
                    {item.lowStockThreshold} {getUnitType(item.product)}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(item.lastUpdated).toLocaleString()}
                  </TableCell>
                  {!readOnly && (
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setEditingItem(item);
                            setNewQuantity(item.quantity.toString());
                            setNewPrice(item.product.price.toString());
                            setNewImage(item.product.image);
                            setNewLowStockThreshold(item.lowStockThreshold.toString());
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDelete(item.id, item.product.name)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        {filteredInventory.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No inventory items found
          </div>
        )}
      </div>

      <Dialog open={!!editingItem} onOpenChange={(open) => {
        if (!open) {
          setEditingItem(null);
          setNewQuantity('');
          setNewPrice('');
          setNewImage('');
          setNewProductName('');
          setNewLowStockThreshold('');
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Product Name, Stock, Price & Image</DialogTitle>
            <DialogDescription>
              Update the product name, quantity, price, and image URL. Leave fields blank to keep current values.
            </DialogDescription>
          </DialogHeader>
          {editingItem && (
            <div className="space-y-4 mt-4">
              <div className="flex items-center gap-4">
                <img
                  src={editingItem.product.image}
                  alt={editingItem.product.name}
                  className="w-16 h-16 rounded-lg object-cover"
                />
                <div>
                  <h4 className="font-medium">{editingItem.product.name}</h4>
                  <p className="text-sm text-muted-foreground">
                    Current stock: {editingItem.quantity} | Current price: {formatPrice(editingItem.product.price)}
                  </p>
                </div>
              </div>
              <div>
                <Label>Product Name</Label>
                <Input
                  type="text"
                  value={newProductName}
                  onChange={(e) => setNewProductName(e.target.value)}
                  placeholder={editingItem.product.name}
                />
              </div>
              <div>
                <Label>New Quantity ({getUnitType(editingItem.product)})</Label>
                <Input
                  type="number"
                  value={newQuantity}
                  onChange={(e) => setNewQuantity(e.target.value)}
                  placeholder={`Enter new quantity in ${getUnitType(editingItem.product)}`}
                />
              </div>
              <div>
                <Label>New Price (INR)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder="Enter new price"
                />
              </div>
              <div>
                <Label>Low Stock Threshold ({getUnitType(editingItem.product)})</Label>
                <Input
                  type="number"
                  value={newLowStockThreshold}
                  onChange={(e) => setNewLowStockThreshold(e.target.value)}
                  placeholder={`Enter low stock threshold in ${getUnitType(editingItem.product)}`}
                />
              </div>
              <div>
                <Label>Image URL</Label>
                <Input
                  type="url"
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  placeholder="Enter image URL (optional)"
                />
              </div>
              <Button onClick={handleUpdateStock} className="w-full">
                Update Stock, Price & Image
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Product Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Product to Inventory</DialogTitle>
            <DialogDescription>
              Create a new product and add it to your inventory. Fill in all required fields marked with *.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Product ID *</Label>
                <Input
                  placeholder="e.g., prod-001"
                  value={newCustomProduct.id}
                  onChange={(e) => setNewCustomProduct(prev => ({...prev, id: e.target.value}))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Product Name *</Label>
                <Input
                  placeholder="e.g., Fresh Apple"
                  value={newCustomProduct.name}
                  onChange={(e) => setNewCustomProduct(prev => ({...prev, name: e.target.value}))}
                  className="mt-1"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Price (INR) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={newCustomProduct.price}
                  onChange={(e) => setNewCustomProduct(prev => ({...prev, price: e.target.value}))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Category</Label>
                <select 
                  className="w-full mt-1 p-2 border rounded-md"
                  value={newCustomProduct.category}
                  onChange={(e) => setNewCustomProduct(prev => ({...prev, category: e.target.value}))}
                >
                  <option value="Fruits">Fruits</option>
                  <option value="Vegetables">Vegetables</option>
                  <option value="Dairy">Dairy</option>
                  <option value="Bakery">Bakery</option>
                  <option value="Meat">Meat</option>
                  <option value="Beverages">Beverages</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            
            <div>
              <Label>Image URL (optional)</Label>
              <Input
                placeholder="https://example.com/image.jpg"
                value={newCustomProduct.image}
                onChange={(e) => setNewCustomProduct(prev => ({...prev, image: e.target.value}))}
                className="mt-1"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Initial Stock Quantity</Label>
                <Input
                  type="number"
                  min="0"
                  value={newCustomProduct.quantity}
                  onChange={(e) => setNewCustomProduct(prev => ({...prev, quantity: parseInt(e.target.value) || 0}))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Low Stock Threshold</Label>
                <Input
                  type="number"
                  min="0"
                  value={newCustomProduct.lowStockThreshold}
                  onChange={(e) => setNewCustomProduct(prev => ({...prev, lowStockThreshold: parseInt(e.target.value) || 0}))}
                  className="mt-1"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleAddProduct}
                disabled={!newCustomProduct.id || !newCustomProduct.name || !newCustomProduct.price}
              >
                Add to Inventory
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
        </>
      )}
    </div>
  );
}
