import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { Product, InventoryItem } from '@/types';
import { useBilling } from '@/context/BillingContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Minus, Plus, Trash2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface TamilIconBillingProps {
  onStockUpdate: (productId: string, quantityChange: number) => void;
  products: Product[];
  inventory: InventoryItem[];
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

// Tamil icon mapping for product categories
const getTamilIcon = (category: string) => {
  const iconMap: { [key: string]: string } = {
    'Fruits': '🍎',
    'Vegetables': '🥬', 
    'Dairy': '🥛',
    'Meat': '🥩',
    'Bakery': '🍞',
    'Beverages': '🥤',
    'Snacks': '🍿',
    'Other': '📦'
  };
  return iconMap[category] || '📦';
};

// Tamil text for UI elements
const getTamilText = (key: string) => {
  const textMap: { [key: string]: string } = {
    'add_to_bill': 'பில்கைச் சேர்க்க',
    'quantity': 'அளவு',
    'price': 'விலை',
    'total': 'மொத்தம்',
    'remove': 'அகற்று',
    'update_stock': 'பங்கு புதுப்பி',
    'out_of_stock': 'பங்கு இல்லை',
    'in_stock': 'பங்கு உள்ளது'
  };
  return textMap[key] || key;
};

export function TamilIconBilling({ onStockUpdate, products, inventory }: TamilIconBillingProps) {
  const { t, language } = useLanguage();
  const { items, addItem, removeItem, updateQuantity, clearBill, getTotal } = useBilling();

  // Handle loading state
  if (!products || !Array.isArray(products) || !inventory || !Array.isArray(inventory)) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">தயாரிப்புகளை ஏற்றுகிறதுகிறது...</p>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <p className="text-muted-foreground">பங்கில் தயாரிப்புகள் இல்லை</p>
        </div>
      </div>
    );
  }

  const getInventoryQuantity = (productId: string) => {
    const inventoryItem = inventory.find(item => item.productId === productId);
    return inventoryItem ? inventoryItem.quantity : 0;
  };

  const isInStock = (productId: string) => {
    return getInventoryQuantity(productId) > 0;
  };

  const handleAddToBill = (product: Product) => {
    if (!isInStock(product.id)) {
      toast.error(getTamilText('out_of_stock'));
      return;
    }
    addItem(product);
  };

  const handleStockUpdate = async (productId: string, change: number) => {
    const currentQuantity = getInventoryQuantity(productId);
    const newQuantity = Math.max(0, currentQuantity + change);
    
    if (newQuantity === 0 && change < 0) {
      toast.error('பங்கு பூஜ்ஜியம் இல்லை');
      return;
    }
    
    try {
      await onStockUpdate(productId, change);
      toast.success('பங்கு வெறுப்படுத்தப்பட்டது');
    } catch (error) {
      toast.error('பங்கு புதுப்பியில் பிழை');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">தயாரிப்பு பட்டியல்</h2>
        <Button 
          variant="outline" 
          onClick={clearBill}
          className="text-red-600 hover:text-red-700"
        >
          <Trash2 className="h-4 w-4 mr-2" />
          பில்கை அழிக்க
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {products.map((product) => {
          const icon = getTamilIcon(product.category);
          const stockQuantity = getInventoryQuantity(product.id);
          const inStock = stockQuantity > 0;
          const inBill = items.some(item => item.productId === product.id);
          
          return (
            <Card key={product.id} className={cn(
              "relative overflow-hidden transition-all duration-200 hover:shadow-xl border-2",
              inStock ? "border-green-200 bg-gradient-to-br from-white to-green-50" : "border-red-200 bg-gradient-to-br from-gray-50 to-red-50",
              !inStock && "opacity-75"
            )}>
              <CardContent className="p-4">
                <div className="text-center space-y-3">
                  {/* Tamil Icon with Background */}
                  <div className="relative">
                    <div className={cn(
                      "w-16 h-16 mx-auto rounded-full flex items-center justify-center text-3xl shadow-md",
                      inStock ? "bg-gradient-to-br from-green-400 to-green-500" : "bg-gradient-to-br from-gray-300 to-gray-400"
                    )}>
                      {icon}
                    </div>
                    {inBill && (
                      <div className="absolute -top-1 -right-1 bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shadow-lg">
                        {items.find(item => item.productId === product.id)?.quantity || 0}
                      </div>
                    )}
                  </div>
                  
                  {/* Product Name */}
                  <h3 className="font-bold text-base text-gray-900 truncate px-1" title={product.name}>
                    {product.name}
                  </h3>
                  
                  {/* Price with Better Contrast */}
                  <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg px-3 py-2 shadow-md">
                    <div className="text-lg font-bold">
                      {formatPrice(product.price)}
                    </div>
                  </div>
                  
                  {/* Stock Status with Clear Text */}
                  <div className={cn(
                    "text-sm font-bold px-3 py-2 rounded-lg shadow-sm",
                    inStock 
                      ? "bg-green-100 text-green-900 border border-green-300" 
                      : "bg-red-100 text-red-900 border border-red-300"
                  )}>
                    {inStock ? `ஸ்டாக்: ${stockQuantity}` : "ஸ்டாக் இல்லை"}
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex gap-2 justify-center mt-3">
                    {/* Stock Update Buttons */}
                    <div className="flex items-center gap-1 bg-white rounded-lg p-1 shadow-md border border-gray-200">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleStockUpdate(product.id, -1)}
                        disabled={!inStock}
                        className="h-7 w-7 p-0 hover:bg-red-100 rounded-md"
                      >
                        <Minus className="h-3 w-3 text-red-600" />
                      </Button>
                      <span className="text-sm font-bold text-gray-900 px-2 min-w-[30px] text-center">
                        {stockQuantity}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleStockUpdate(product.id, 1)}
                        className="h-7 w-7 p-0 hover:bg-green-100 rounded-md"
                      >
                        <Plus className="h-3 w-3 text-green-600" />
                      </Button>
                    </div>
                    
                    {/* Add to Bill Button */}
                    <Button
                      size="sm"
                      onClick={() => handleAddToBill(product)}
                      disabled={!inStock || inBill}
                      className={cn(
                        "px-4 py-2 font-bold rounded-md shadow-md transition-all duration-200",
                        inStock && !inBill 
                          ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white" 
                          : "bg-gray-300 text-gray-500 cursor-not-allowed"
                      )}
                    >
                      {inBill ? "சேர்க்கப்பட்டது" : "சேர்க்க"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Bill Summary */}
      {items.length > 0 && (
        <Card className="sticky bottom-4">
          <CardContent className="p-4">
            <div className="text-center space-y-2">
              <div className="text-sm text-gray-600">
                பில்கையில் {items.length} பொருட்கள்
              </div>
              <div className="text-2xl font-bold text-green-600">
                {getTamilText('total')}: {formatPrice(getTotal())}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
