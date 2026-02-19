import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CartItem, BillItem, Product, PaymentMode } from '@/types';

interface BillingContextType {
  items: CartItem[];
  paymentMode: PaymentMode;
  addItem: (product: Product, options?: { weight?: number; measurementType?: 'UNIT' | 'WEIGHT' }) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  setPaymentMode: (mode: PaymentMode) => void;
  clearBill: () => void;
  getTotal: () => number;
  updateItemPrice?: (productId: string, newPrice: number) => void;
  removeItemsByProductIds: (productIds: string[]) => void;
  getPendingStockChanges: () => { productId: string; quantityChange: number }[];
  clearPendingStockChanges: () => void;
  applyPendingStockChanges: () => void;
}

const BillingContext = createContext<BillingContextType | undefined>(undefined);

export function BillingProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('cash');
  const [pendingStockChanges, setPendingStockChanges] = useState<{ productId: string; quantityChange: number }[]>([]);

  const addItem = (product: Product, options?: { weight?: number; measurementType?: 'UNIT' | 'WEIGHT' }) => {
    setItems((prev) => {
      const existingItem = prev.find((item) => item.productId === product.id);
      
      if (existingItem) {
        // Track stock change
        setPendingStockChanges(changes => [
          ...changes.filter(c => c.productId !== product.id),
          { productId: product.id, quantityChange: -1 }
        ]);
        
        return prev.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                totalPrice: (item.quantity + 1) * item.price,
              }
            : item
        );
      }
      
      // Calculate price for weight-based items
      let price = product.price;
      let totalPrice = product.price;
      
      if (options?.measurementType === 'WEIGHT' && options.weight) {
        const weightInKg = options.weight / 1000;
        price = product.price * weightInKg;
        totalPrice = price;
      }
      
      // Track stock change for new item
      setPendingStockChanges(changes => [
        ...changes.filter(c => c.productId !== product.id),
        { productId: product.id, quantityChange: -1 }
      ]);
      
      return [
        ...prev,
        {
          productId: product.id,
          product,
          quantity: 1,
          price,
          totalPrice,
          weight: options?.weight,
          measurementType: options?.measurementType || 'UNIT',
        },
      ];
    });
  };

  const removeItem = (productId: string) => {
    setItems((prev) => {
      const item = prev.find((item) => item.productId === productId);
      if (item) {
        // Track stock change for removed item
        setPendingStockChanges(changes => [
          ...changes.filter(c => c.productId !== productId),
          { productId, quantityChange: item.quantity }
        ]);
      }
      return prev.filter((item) => item.productId !== productId);
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    
    setItems((prev) => {
      const currentItem = prev.find((item) => item.productId === productId);
      if (currentItem) {
        const quantityDifference = quantity - currentItem.quantity;
        
        // Track stock change
        setPendingStockChanges(changes => [
          ...changes.filter(c => c.productId !== productId),
          { productId, quantityChange: -quantityDifference }
        ]);
      }
      
      return prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity, totalPrice: quantity * item.price }
          : item
      );
    });
  };

  const clearBill = () => {
    setItems([]);
    setPaymentMode('cash');
    // Clear pending stock changes when bill is cleared
    setPendingStockChanges([]);
  };

  const getTotal = () => {
    return items.reduce((sum, item) => sum + item.totalPrice, 0);
  };

  const updateItemPrice = (productId: string, newPrice: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, price: newPrice, totalPrice: newPrice * item.quantity }
          : item
      )
    );
  };

  const removeItemsByProductIds = (productIds: string[]) => {
    setItems((prev) => prev.filter((item) => !productIds.includes(item.productId)));
  };

  const getPendingStockChanges = () => {
    return pendingStockChanges;
  };

  const clearPendingStockChanges = () => {
    setPendingStockChanges([]);
  };

  const applyPendingStockChanges = () => {
    // This function should be called by the parent component to apply pending changes to inventory
    // The actual implementation will be handled by the parent component that has access to inventory update functions
    console.log('Pending stock changes ready to be applied:', pendingStockChanges);
  };

  return (
    <BillingContext.Provider
      value={{
        items,
        paymentMode,
        addItem,
        removeItem,
        updateQuantity,
        setPaymentMode,
        clearBill,
        getTotal,
        updateItemPrice,
        removeItemsByProductIds,
        getPendingStockChanges,
        clearPendingStockChanges,
        applyPendingStockChanges,
      }}
    >
      {children}
    </BillingContext.Provider>
  );
}

export function useBilling() {
  const context = useContext(BillingContext);
  if (context === undefined) {
    throw new Error('useBilling must be used within a BillingProvider');
  }
  return context;
}
