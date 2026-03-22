import { useState } from 'react';
import { Product } from '@/types';
import { ProductCard } from './ProductCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, RefreshCw } from 'lucide-react';
import { InventoryItem } from '@/types';
import { toast } from 'sonner';

interface ProductGridProps {
  products: Product[];
  inventory?: InventoryItem[];
  onStockUpdate?: (productId: string, quantityChange: number) => void;
  onRefresh?: () => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

export function ProductGrid({ 
  products, 
  inventory = [], 
  onStockUpdate, 
  onRefresh,
  searchQuery: externalSearchQuery,
  onSearchChange
}: ProductGridProps) {
  const [internalSearchQuery, setInternalSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Use external state if provided, otherwise use internal state
  const searchQuery = externalSearchQuery !== undefined ? externalSearchQuery : internalSearchQuery;
  const handleSearchChange = (value: string) => {
    if (onSearchChange) {
      onSearchChange(value);
    } else {
      setInternalSearchQuery(value);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      if (onRefresh) {
        await onRefresh();
      }
      toast.success('Products refreshed successfully');
    } catch (error) {
      console.error('Error refreshing products:', error);
      toast.error('Failed to refresh products');
    } finally {
      setRefreshing(false);
    }
  };

  const filteredProducts = products.filter(
    (product) => {
      // Show products that are active, and either have inventory with stock OR no inventory yet
      const inventoryItem = inventory.find(item => item.productId === product.id);
      return product.isActive && 
             (inventoryItem ? inventoryItem.quantity > 0 : true) &&
             product.name.toLowerCase().includes(searchQuery.toLowerCase());
    }
  );

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Products</h2>
        <Button 
          variant="outline" 
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>
      
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {filteredProducts.map((product) => {
          const inventoryItem = inventory.find(item => item.productId === product.id);
          return (
            <ProductCard 
              key={product.id} 
              product={product} 
              stock={inventoryItem?.quantity || 0}
              onStockUpdate={onStockUpdate}
            />
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No products found
        </div>
      )}
    </div>
  );
}
