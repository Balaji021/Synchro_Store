import { useBilling } from '@/context/BillingContext';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Minus, Plus, Trash2, Mic } from 'lucide-react';
import { toast } from 'sonner';
import { Product, InventoryItem } from '@/types';
import { createBill } from '@/services/database';
import { useState } from 'react';
import { VoiceInputModal } from '@/components/vendor/VoiceInputModal';

interface BillPanelProps {
  onStockUpdate?: (productId: string, quantityChange: number) => void;
  products?: Product[];
  inventory?: InventoryItem[];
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

// Helper function to determine unit type based on product (same as inventory)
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

export function BillPanel({ onStockUpdate, products = [], inventory = [] }: BillPanelProps) {
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const {
    items,
    paymentMode,
    updateQuantity,
    setPaymentMode,
    clearBill,
    getTotal,
    getPendingStockChanges,
    clearPendingStockChanges,
  } = useBilling();

  // Get current product price
  const getProductPrice = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      return product.price;
    }
    
    // Fallback to the cached price from the item if product not found
    const item = items.find(item => item.productId === productId);
    return item ? item.price : 0;
  };

  const handleDecreaseQuantity = (productId: string, currentQuantity: number) => {
    if (currentQuantity > 1) {
      updateQuantity(productId, currentQuantity - 1);
      onStockUpdate?.(productId, 1); // Increase stock immediately
    } else if (currentQuantity === 1) {
      // If removing the last item, we need to handle this differently
      // For now, just update quantity to 0 (which should remove the item)
      updateQuantity(productId, 0);
      onStockUpdate?.(productId, 1); // Return stock for the removed item
    }
  };

  const handleIncreaseQuantity = (productId: string, currentQuantity: number) => {
    // Check if there's enough stock available
    const inventoryItem = inventory.find(item => item.productId === productId);
    if (!inventoryItem) {
      toast.error('Product not found in inventory');
      return;
    }
    
    // Check if adding one more item would exceed available stock
    const currentBillQuantity = items.find(item => item.productId === productId)?.quantity || 0;
    if (currentBillQuantity >= inventoryItem.quantity) {
      toast.error(`Insufficient stock. Only ${inventoryItem.quantity} units available.`);
      return;
    }
    
    updateQuantity(productId, currentQuantity + 1);
    onStockUpdate?.(productId, -1); // Decrease stock immediately
  };

  // Calculate total using current prices
  const getDynamicTotal = () => {
    return items.reduce((total, item) => {
      const currentPrice = getProductPrice(item.productId);
      return total + (currentPrice * item.quantity);
    }, 0);
  };

  const handleClearBill = () => {
    // For real-time stock updates, we need to return all items to stock
    items.forEach(item => {
      onStockUpdate?.(item.productId, item.quantity);
    });
    
    // Clear the bill
    clearBill();
  };

  const handleSaveBill = async () => {
    if (items.length === 0) {
      toast.error('Add at least one item to the bill');
      return;
    }
    
    try {
      // Get pending stock changes to ensure inventory is properly updated
      const pendingChanges = getPendingStockChanges();
      
      // Apply any remaining stock changes to inventory
      if (pendingChanges.length > 0) {
        console.log('Applying pending stock changes:', pendingChanges);
        pendingChanges.forEach(change => {
          onStockUpdate?.(change.productId, change.quantityChange);
        });
      }
      
      // Create bill data
      const billData = {
        vendorId: '1', // Hardcoded for now, should come from auth context
        vendorName: 'Default Vendor', // Hardcoded for now, should come from auth context
        billNumber: `INV-${Date.now()}`,
        totalAmount: getDynamicTotal(),
        paymentMode: paymentMode,
        status: 'completed' as const,
        customerName: 'Walk-in Customer',
        customerPhone: '',
        notes: 'Generated via billing system',
        items: items.map(item => ({
          id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Generate unique ID
          billId: '', // Will be set by the database function
          productId: item.productId,
          productName: item.product.name,
          productPrice: item.price,
          quantity: item.quantity,
          totalPrice: item.price * item.quantity,
          createdAt: new Date().toISOString()
        }))
      };
      
      console.log('Saving bill data:', billData);
      
      // Save bill to database
      await createBill(billData);
      
      toast.success(`Bill ${billData.billNumber} saved successfully! Inventory updated.`);
      
      // Clear pending stock changes and bill
      clearPendingStockChanges();
      clearBill();
    } catch (error) {
      console.error('Error saving bill:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      toast.error(`Failed to save bill: ${error.message || 'Unknown error'}`);
    }
  };

  return (
    <div className="bill-panel h-fit sticky top-6">
      <h2 className="text-xl font-semibold mb-2">Current Bill</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Items added for the current transaction.
      </p>

      <div className="space-y-4 min-h-[200px] max-h-[400px] overflow-y-auto">
        {items.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No items added yet
          </div>
        ) : (
          items.map((item) => {
            const currentPrice = getProductPrice(item.productId);
            const itemTotal = currentPrice * item.quantity;
            
            return (
              <div key={item.productId} className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium truncate">{item.product.name}</h4>
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(currentPrice)} × {item.quantity} {getUnitType(item.product)}
                  </p>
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
                    onClick={() => handleIncreaseQuantity(item.productId, item.quantity)}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                
                <span className="font-medium w-16 text-right">
                  {formatPrice(itemTotal)}
                </span>
              </div>
            );
          })
        )}
      </div>

      <div className="border-t border-border mt-6 pt-6">
        <div className="flex items-center justify-between mb-6">
          <span className="text-lg font-semibold">Total</span>
          <span className="text-2xl font-bold">{formatPrice(getDynamicTotal())}</span>
        </div>

        <div className="flex gap-3 mb-4">
          <Select value={paymentMode} onValueChange={(v) => setPaymentMode(v as any)}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Payment" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cash">Cash</SelectItem>
              <SelectItem value="card">Card</SelectItem>
              <SelectItem value="upi">UPI</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            onClick={() => setVoiceModalOpen(true)}
            title="Voice input for notes and details"
            className="gap-2"
          >
            <Mic className="h-4 w-4" />
            Voice
          </Button>

          <Button
            variant="outline"
            onClick={handleClearBill}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear Bill
          </Button>
        </div>

        <Button onClick={handleSaveBill} className="w-full" size="lg">
          Save Bill & Print
        </Button>
      </div>

      {/* Voice Input Modal */}
      <VoiceInputModal
        isOpen={voiceModalOpen}
        onClose={() => setVoiceModalOpen(false)}
        onTextCapture={(text) => {
          toast.success('Voice input captured: ' + text);
          setVoiceModalOpen(false);
        }}
        title="Add Notes via Voice"
      />
    </div>
  );
}
