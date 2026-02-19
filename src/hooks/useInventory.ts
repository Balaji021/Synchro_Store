import { useState, useEffect, useMemo } from 'react';
import { Product, InventoryItem } from '@/types';
import { 
  getProducts, 
  getInventory, 
  addProduct, 
  addInventoryItem, 
  updateInventoryItem, 
  updateProduct, 
  deleteInventoryItem,
  subscribeToInventory,
  subscribeToProducts
} from '@/services/database';
import { toast } from 'sonner';

// Helper function to get current IST timestamp
const getISTTimestamp = () => {
  const now = new Date();
  // IST is UTC+5:30
  const istOffset = 5.5 * 60 * 60 * 1000; // 5.5 hours in milliseconds
  const istTime = new Date(now.getTime() + istOffset);
  return istTime.toISOString();
};

export interface InventoryMetrics {
  totalProducts: number;
  totalStock: number;
  totalValue: number;
  lowStockCount: number;
}

export interface UseInventoryReturn {
  products: Product[];
  inventory: InventoryItem[];
  loading: boolean;
  refreshing: boolean;
  metrics: InventoryMetrics;
  refresh: () => Promise<void>;
  addProduct: (product: Product) => Promise<void>;
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => Promise<void>;
  updateInventoryItem: (id: string, updates: Partial<InventoryItem>) => Promise<void>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  deleteInventoryItem: (id: string) => Promise<void>;
}

export const useInventory = (vendorId: string = '1'): UseInventoryReturn => {
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load initial data
  const loadData = async () => {
    try {
      setLoading(true);
      const [productsData, inventoryData] = await Promise.all([
        getProducts(),
        getInventory(vendorId)
      ]);
      
      // Ensure inventory items have complete product data
      const inventoryWithProducts = inventoryData.map(item => ({
        ...item,
        product: productsData.find(p => p.id === item.productId) || item.product
      }));
      
      setProducts(productsData);
      setInventory(inventoryWithProducts);
    } catch (error) {
      console.error('Error loading inventory data:', error);
      toast.error('Failed to load inventory data');
    } finally {
      setLoading(false);
    }
  };

  // Manual refresh function
  const refresh = async () => {
    setRefreshing(true);
    try {
      const [productsData, inventoryData] = await Promise.all([
        getProducts(),
        getInventory(vendorId)
      ]);
      
      // Ensure inventory items have complete product data
      const inventoryWithProducts = inventoryData.map(item => ({
        ...item,
        product: productsData.find(p => p.id === item.productId) || item.product
      }));
      
      setProducts(productsData);
      setInventory(inventoryWithProducts);
      toast.success('Data refreshed successfully');
    } catch (error) {
      console.error('Error refreshing data:', error);
      toast.error('Failed to refresh data');
    } finally {
      setRefreshing(false);
    }
  };

  // Calculate inventory metrics
  const metrics = useMemo(() => {
    const totalProducts = inventory.length;
    const totalStock = inventory.reduce((sum, item) => sum + item.quantity, 0);
    const totalValue = inventory.reduce((sum, item) => {
      if (!item.product || !item.product.price) return sum;
      return sum + (item.product.price * item.quantity);
    }, 0);
    const lowStockCount = inventory.filter(
      item => item.quantity <= item.lowStockThreshold
    ).length;

    return {
      totalProducts,
      totalStock,
      totalValue,
      lowStockCount
    };
  }, [inventory]);

  // Set up real-time subscriptions
  useEffect(() => {
    loadData();

    const inventorySubscription = subscribeToInventory(vendorId, (payload) => {
      if (payload.eventType === 'INSERT') {
        setInventory(prev => [payload.new, ...prev]);
      } else if (payload.eventType === 'UPDATE') {
        setInventory(prev => prev.map(item =>
          item.id === payload.new.id ? payload.new : item
        ));
      } else if (payload.eventType === 'DELETE') {
        setInventory(prev => prev.filter(item => item.id !== payload.old.id));
      }
    });

    const productSubscription = subscribeToProducts((payload) => {
      if (payload.eventType === 'INSERT') {
        setProducts(prev => [payload.new, ...prev]);
        // Also update inventory items with the new product
        setInventory(prev => prev.map(item =>
          item.productId === payload.new.id
            ? { ...item, product: payload.new }
            : item
        ));
      } else if (payload.eventType === 'UPDATE') {
        setProducts(prev => prev.map(product =>
          product.id === payload.new.id ? payload.new : product
        ));
        // Also update inventory items with the updated product
        setInventory(prev => prev.map(item =>
          item.productId === payload.new.id
            ? { ...item, product: payload.new }
            : item
        ));
      } else if (payload.eventType === 'DELETE') {
        setProducts(prev => prev.filter(product => product.id !== payload.old.id));
        setInventory(prev => prev.filter(item => item.productId !== payload.old.id));
      }
    });

    return () => {
      inventorySubscription?.unsubscribe();
      productSubscription?.unsubscribe();
    };
  }, [vendorId]);

  // CRUD operations
  const handleAddProduct = async (product: Product) => {
    try {
      await addProduct(product);
      toast.success(`${product.name} added successfully`);
    } catch (error: any) {
      console.error('Error adding product:', error);
      if (error.message.includes('already exists')) {
        toast.error('A product with this ID already exists');
      } else {
        toast.error('Failed to add product');
      }
    }
  };

  const handleAddInventoryItem = async (item: Omit<InventoryItem, 'id'>) => {
    try {
      await addInventoryItem(item);
      toast.success('Inventory item added successfully');
    } catch (error) {
      console.error('Error adding inventory item:', error);
      toast.error('Failed to add inventory item');
    }
  };

  const handleUpdateInventoryItem = async (id: string, updates: Partial<InventoryItem>) => {
    try {
      await updateInventoryItem(id, updates);
      toast.success('Inventory updated successfully');
    } catch (error) {
      console.error('Error updating inventory:', error);
      toast.error('Failed to update inventory');
    }
  };

  const handleUpdateProduct = async (id: string, updates: Partial<Product>) => {
    try {
      await updateProduct(id, updates);
      toast.success('Product updated successfully');
    } catch (error) {
      console.error('Error updating product:', error);
      toast.error('Failed to update product');
    }
  };

  const handleDeleteInventoryItem = async (id: string) => {
    try {
      await deleteInventoryItem(id);
      toast.success('Inventory item deleted successfully');
    } catch (error) {
      console.error('Error deleting inventory item:', error);
      toast.error('Failed to delete inventory item');
    }
  };

  return {
    products,
    inventory,
    loading,
    refreshing,
    metrics,
    refresh,
    addProduct: handleAddProduct,
    addInventoryItem: handleAddInventoryItem,
    updateInventoryItem: handleUpdateInventoryItem,
    updateProduct: handleUpdateProduct,
    deleteInventoryItem: handleDeleteInventoryItem
  };
};
