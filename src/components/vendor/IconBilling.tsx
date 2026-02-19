import { useState } from 'react';
import { Product, InventoryItem } from '@/types';
import { useBilling } from '@/context/BillingContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface IconBillingProps {
  products: Product[];
  inventory: InventoryItem[];
  onStockUpdate: (productId: string, quantityChange: number) => void;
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

export function IconBilling({ products, inventory, onStockUpdate }: IconBillingProps) {
  const { items, addItem, removeItem, updateQuantity, clearBill, getTotal } = useBilling();

  // Filter products that have stock > 0
  const availableProducts = products.filter(product => {
    const inventoryItem = inventory.find(item => item.productId === product.id);
    return product.isActive && inventoryItem && inventoryItem.quantity > 0;
  });

  const handleProductClick = (product: Product) => {
    const inventoryItem = inventory.find(item => item.productId === product.id);
    if (!inventoryItem || inventoryItem.quantity <= 0) {
      toast.error('Product is out of stock');
      return;
    }

    // Add to cart and immediately update stock
    addItem(product);
    onStockUpdate(product.id, -1); // Decrease stock immediately
  };

  const handleDecreaseQuantity = (productId: string, currentQuantity: number) => {
    if (currentQuantity > 1) {
      updateQuantity(productId, currentQuantity - 1);
      onStockUpdate(productId, 1); // Increase stock immediately
    } else if (currentQuantity === 1) {
      removeItem(productId);
      onStockUpdate(productId, 1); // Return stock immediately
    }
  };

  const handleIncreaseQuantity = (productId: string) => {
    const inventoryItem = inventory.find(item => item.productId === productId);
    if (!inventoryItem || inventoryItem.quantity <= 0) {
      toast.error('Product is out of stock');
      return;
    }

    updateQuantity(productId, (items.find(item => item.productId === productId)?.quantity || 0) + 1);
    onStockUpdate(productId, -1); // Decrease stock immediately
  };

  const handleClearBill = () => {
    // Return all items to stock
    items.forEach(item => {
      onStockUpdate(item.productId, item.quantity);
    });
    clearBill();
  };

  const getProductStock = (productId: string) => {
    const inventoryItem = inventory.find(item => item.productId === productId);
    return inventoryItem ? inventoryItem.quantity : 0;
  };

  return (
    <div className="space-y-6">
      {/* Product Icons Grid */}
      <Card>
        <CardContent className="p-6">
          <h2 className="text-xl font-semibold mb-4">Quick Add Products</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {availableProducts.map((product) => {
              const stock = getProductStock(product.id);
              const isInCart = items.some(item => item.productId === product.id);
              const cartQuantity = items.find(item => item.productId === product.id)?.quantity || 0;
              
              return (
                <div key={product.id} className="relative">
                  <button
                    onClick={() => handleProductClick(product)}
                    disabled={stock <= 0}
                    className={cn(
                      'w-full aspect-square rounded-lg border-2 transition-all duration-200 flex flex-col items-center justify-center p-2',
                      stock > 0 
                        ? 'border-border hover:border-primary hover:bg-primary/5 cursor-pointer' 
                        : 'border-muted bg-muted/50 cursor-not-allowed opacity-50',
                      isInCart && 'border-primary bg-primary/10'
                    )}
                  >
                    <div className="w-8 h-8 mb-1">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-contain rounded"
                      />
                    </div>
                    <span className="text-xs font-medium text-center line-clamp-2">
                      {product.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatPrice(product.price)}
                    </span>
                    <span className={cn(
                      'text-xs px-1 py-0.5 rounded-full mt-1',
                      stock > 5 ? 'bg-green-100 text-green-700' : 
                      stock > 0 ? 'bg-yellow-100 text-yellow-700' : 
                      'bg-red-100 text-red-700'
                    )}>
                      {stock}
                    </span>
                  </button>
                  
                  {isInCart && cartQuantity > 0 && (
                    <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                      {cartQuantity}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          
          {availableProducts.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No products available with stock
            </div>
          )}
        </CardContent>
      </Card>

      {/* Current Bill Panel */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Current Bill</h3>
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearBill}
              disabled={items.length === 0}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear
            </Button>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No items added yet
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const stock = getProductStock(item.productId);
                return (
                  <div key={item.productId} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-10 h-10 object-cover rounded"
                      />
                      <div>
                        <h4 className="font-medium">{item.product.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {formatPrice(item.product.price)} × {item.quantity}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleDecreaseQuantity(item.productId, item.quantity)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleIncreaseQuantity(item.productId)}
                        disabled={stock <= 0}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <span className="font-medium w-20 text-right">
                        {formatPrice(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                );
              })}
              
              <div className="border-t pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-xl font-bold">{formatPrice(getTotal())}</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
