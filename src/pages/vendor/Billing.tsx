import { useState, useEffect, useRef } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProductGrid } from '@/components/vendor/ProductGrid';
import { BillPanel } from '@/components/vendor/BillPanel';
import { VoiceToTextGrid } from '@/components/vendor/VoiceToTextGrid';
import { IconBilling } from '@/components/vendor/IconBilling';
import { TamilIconBilling } from '@/components/vendor/TamilIconBilling';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutGrid, Mic } from 'lucide-react';
import { useBilling } from '@/context/BillingContext';
import { useLanguage } from '@/context/LanguageContext';
import { getProducts, getInventory, updateInventoryItem, subscribeToInventory, subscribeToProducts, getInventoryItemByProductId } from '@/services/database';
import { toast } from 'sonner';
import { InventoryItem } from '@/types';
import { parseVoiceCommand } from '@/services/groqService';

export default function VendorBilling() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { updateItemPrice, items, getPendingStockChanges, removeProcessedStockChanges } = useBilling();
  const { t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('grid');
  const { addItem, updateQuantity, items: cartItems } = useBilling();
  const processingRef = useRef<Set<string>>(new Set());

  // Load data from Supabase and set up real-time subscription
  const loadInventoryData = async () => {
    try {
      const [productsData, inventoryData] = await Promise.all([
        getProducts(),
        getInventory('1')
      ]);

      // Filter products to only include those that are in inventory
      const inventoryProductIds = inventoryData.map(item => item.productId);
      const availableProducts = productsData.filter(product =>
        inventoryProductIds.includes(product.id)
      );

      setProducts(availableProducts);
      setInventory(inventoryData);
    } catch (error) {
      console.error('Error loading inventory data:', error);
      toast.error('Failed to load inventory data');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadInventoryData();
      toast.success('Data refreshed successfully');
    } catch (error) {
      console.error('Error refreshing data:', error);
      toast.error('Failed to refresh data');
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadInventoryData();

    // Set up real-time inventory subscription
    const inventorySubscription = subscribeToInventory('1', (payload) => {
      console.log('Inventory change received:', payload);

      if (payload.eventType === 'UPDATE') {
        const updatedItem = payload.new;
        setInventory(prev => prev.map(item =>
          item.id === updatedItem.id
            ? {
              ...item,
              quantity: updatedItem.quantity,
              lastUpdated: updatedItem.last_updated
            }
            : item
        ));
      } else if (payload.eventType === 'INSERT') {
        const newItem = payload.new;
        setInventory(prev => [...prev, {
          ...newItem,
          productId: newItem.product_id,
          lastUpdated: newItem.last_updated,
          lowStockThreshold: newItem.low_stock_threshold,
          vendorId: newItem.vendor_id
        }]);

        // When new inventory item is added, add the corresponding product
        setProducts(prev => {
          const productIds = prev.map(p => p.id);
          if (!productIds.includes(newItem.product_id)) {
            // This would require fetching the product details
            // For now, reload all data to ensure consistency
            loadInventoryData();
          }
          return prev;
        });
      } else if (payload.eventType === 'DELETE') {
        const deletedItem = payload.old;
        setInventory(prev => prev.filter(item => item.id !== deletedItem.id));

        // When inventory item is deleted, remove the corresponding product
        setProducts(prev => prev.filter(product => product.id !== deletedItem.product_id));
      }
    });

    // Set up real-time products subscription
    const productsSubscription = subscribeToProducts((payload) => {
      console.log('Product change received:', payload);

      // Reload data when products change to ensure filtering is applied
      loadInventoryData();
    });

    // Cleanup subscriptions on unmount
    return () => {
      if (inventorySubscription) {
        inventorySubscription.unsubscribe();
      }
      if (productsSubscription) {
        productsSubscription.unsubscribe();
      }
    };
  }, []);

  // Function to update inventory stock in database
  const updateInventoryStock = async (productId: string, quantityChange: number) => {
    try {
      console.log(`Updating inventory stock: ${productId}, change: ${quantityChange}`);

      // Fetch fresh inventory item to ensure we have latest quantity
      // Logic relies on current DB state, not potentially stale local state
      const inventoryItem = await getInventoryItemByProductId(productId);

      if (!inventoryItem) {
        toast.error('Product not found in inventory');
        return;
      }

      // Calculate new quantity
      const newQuantity = Math.max(0, inventoryItem.quantity + quantityChange);

      // Update inventory using TypeScript database service
      await updateInventoryItem(inventoryItem.id, { quantity: newQuantity });

      // Update local state is handled by subscription, but we can optimistically update too if needed
      // We'll let the subscription handle it to keep single source of truth or just update for immediate UI feedback

      // Show success message
      if (quantityChange < 0) {
        // toast.success(`Stock reduced for ${inventoryItem.product?.name || productId}`);
      } else {
        // toast.success(`Stock increased for ${inventoryItem.product?.name || productId}`);
      }

    } catch (error) {
      console.error('Error updating inventory:', error);
      toast.error('Failed to update stock');
    }
  };

  // Apply pending stock changes to inventory when items change
  useEffect(() => {
    const processChanges = async () => {
      const pendingChanges = getPendingStockChanges();

      const changesToProcess = pendingChanges.filter(change => !processingRef.current.has(change.id));

      if (changesToProcess.length > 0) {
        console.log('Applying pending stock changes to inventory:', changesToProcess);

        changesToProcess.forEach(change => processingRef.current.add(change.id));

        const processedIds: string[] = [];

        // Process sequentially to avoid race conditions
        for (const change of changesToProcess) {
          try {
            await updateInventoryStock(change.productId, change.quantityChange);
            processedIds.push(change.id);
          } catch (error) {
            console.error("Failed to process stock change", change, error);
            processingRef.current.delete(change.id);
          }
        }

        if (processedIds.length > 0) {
          removeProcessedStockChanges(processedIds);
          processedIds.forEach(id => processingRef.current.delete(id));
        }
      }
    };

    processChanges();
  }, [items, getPendingStockChanges, removeProcessedStockChanges]);

  // Update billing prices when products change, but only for items in cart
  useEffect(() => {
    items.forEach(item => {
      const product = products.find(p => p.id === item.productId);
      if (product && product.price !== item.price) {
        updateItemPrice?.(item.productId, product.price);
      }
    });
  }, [products, items, updateItemPrice]);

  // Shared voice command processor
  const handleVoiceCommandProcessing = async (text: string) => {
    toast.info('Processing voice command...');
    setSearchQuery(text);

    const availableProductNames = products.map(p => p.name);
    const result = await parseVoiceCommand(text, availableProductNames);

    if (result.error) {
      toast.error(result.error);
      // If item not found, just leave the search query populated so user can manually search/add
      return;
    }

    if (result.productName) {
      // Find the product
      const product = products.find(p => p.name.toLowerCase() === result.productName?.toLowerCase());

      if (product) {
        // Check inventory
        const inventoryItem = inventory.find(i => i.productId === product.id);

        if (inventoryItem) {
          // Add item to bill (quantity default 1 or parsed)
          const qty = result.quantity || 1;
          const weight = result.weight;
          const measurementType = result.measurementType || 'UNIT';

          // Check if item already in cart to update quantity or add new
          const existingCartItem = cartItems.find(item => item.productId === product.id);

          // Validation Logic
          // inventoryItem.quantity represents stock
          let isSufficient = true;

          if (measurementType === 'WEIGHT') {
            // If inventory tracks weight in grams
            if (weight && inventoryItem.quantity < weight) {
              isSufficient = false;
              toast.error(`Insufficient stock! Available: ${inventoryItem.quantity}g, Requested: ${weight}g`);
            }
          } else {
            // UNIT check
            if (inventoryItem.quantity < qty) {
              isSufficient = false;
              toast.error(`Insufficient stock! Available: ${inventoryItem.quantity}, Requested: ${qty}`);
            }
          }

          if (!isSufficient) {
            return; // Stop execution
          }

          // Validated successfully. 

          // Validated successfully. 

          if (existingCartItem && measurementType === 'UNIT') {
            updateQuantity(product.id, existingCartItem.quantity + qty);
            toast.success(`Updated ${product.name} quantity to ${existingCartItem.quantity + qty}`);
            // Context handles stock update via pending changes
          } else {
            if (measurementType === 'WEIGHT' && weight) {
              addItem(product, { weight, measurementType: 'WEIGHT', quantity: 1 });
              toast.success(`Added ${weight}g ${product.name} to bill`);
              // Context handles stock update via pending changes
            } else {
              // Atomic add with quantity
              addItem(product, { quantity: qty });
              toast.success(`Added ${qty} ${product.name}(s) to bill`);
              // Context handles stock update via pending changes
            }
          }
          setActiveTab('grid');
        } else {
          toast.error(`Product ${product.name} not found in inventory`);
        }
      } else {
        toast.error(`Product ${result.productName} not found in database`);
      }
    }
  };

  return (
    <DashboardLayout title="">
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="flex gap-6">
          <div className="flex-1">
            {language === 'ta' ? (
              // Tamil: Show Product Grid and Voice Grid
              // Tamil: Show Product Grid and Voice Grid
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="grid" className="flex items-center gap-2">
                    <LayoutGrid className="h-4 w-4" />
                    {t('billing.product_grid')}
                  </TabsTrigger>
                  <TabsTrigger value="voice" className="flex items-center gap-2">
                    <Mic className="h-4 w-4" />
                    Voice Input
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="grid">
                  <ProductGrid
                    products={products}
                    inventory={inventory}
                    onStockUpdate={updateInventoryStock}
                    onRefresh={handleRefresh}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                  />
                </TabsContent>

                <TabsContent value="voice">
                  <VoiceToTextGrid
                    language="ta-IN"
                    title="குரல் உள்ளீடு (Voice Input)"
                    placeholder="பேசத் தொடங்க மைக்ரோஃபோனை அனுமதிக்கவும்..."
                    onTextCapture={handleVoiceCommandProcessing}
                  />
                </TabsContent>

                <TabsContent value="voice">
                  <VoiceToTextGrid
                    language="en-US"
                    title="Voice to Text Converter"
                    placeholder="Click 'Start' and speak to convert your voice to text..."
                    onTextCapture={handleVoiceCommandProcessing}
                  />
                </TabsContent>
              </Tabs>
            ) : (
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="grid" className="flex items-center gap-2">
                    <LayoutGrid className="h-4 w-4" />
                    Product Grid
                  </TabsTrigger>
                  <TabsTrigger value="voice" className="flex items-center gap-2">
                    <Mic className="h-4 w-4" />
                    Voice Input
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="grid">
                  <ProductGrid
                    products={products}
                    inventory={inventory}
                    onStockUpdate={updateInventoryStock}
                    onRefresh={handleRefresh}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                  />
                </TabsContent>

                <TabsContent value="voice">
                  <VoiceToTextGrid
                    language="en-US"
                    title="Voice Input"
                    placeholder="Click to start..."
                    onTextCapture={handleVoiceCommandProcessing}
                  />
                </TabsContent>
              </Tabs>
            )}
          </div>

          <div className="w-96">
            <BillPanel onStockUpdate={updateInventoryStock} products={products} inventory={inventory} />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
