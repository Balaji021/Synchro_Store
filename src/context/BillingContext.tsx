import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { CartItem, Product, PaymentMode } from '@/types';

// Using a transaction-like event system for stock changes to avoid race conditions
export interface StockChange {
  id: string;
  productId: string;
  quantityChange: number;
}

interface BillingState {
  items: CartItem[];
  paymentMode: PaymentMode;
  pendingStockChanges: StockChange[];
}

type BillingAction =
  | { type: 'ADD_ITEM'; payload: { product: Product; options?: { quantity?: number; weight?: number; measurementType?: 'UNIT' | 'WEIGHT' } } }
  | { type: 'REMOVE_ITEM'; payload: { productId: string } }
  | { type: 'UPDATE_QUANTITY'; payload: { productId: string; quantity: number } }
  | { type: 'SET_PAYMENT_MODE'; payload: { mode: PaymentMode } }
  | { type: 'CLEAR_BILL' }
  | { type: 'UPDATE_ITEM_PRICE'; payload: { productId: string; newPrice: number } }
  | { type: 'REMOVE_ITEMS_BY_IDS'; payload: { productIds: string[] } }
  | { type: 'REMOVE_PROCESSED_CHANGES'; payload: { changeIds: string[] } }
  | { type: 'CLEAR_ALL_CHANGES' };

const initialState: BillingState = {
  items: [],
  paymentMode: 'cash',
  pendingStockChanges: [],
};

const generateChangeId = () => `change-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

function billingReducer(state: BillingState, action: BillingAction): BillingState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { product, options } = action.payload;
      const qtyToAdd = options?.quantity || 1;
      let stockChangeAmount = -qtyToAdd;

      if (options?.measurementType === 'WEIGHT' && options.weight) {
        stockChangeAmount = -options.weight;
      }

      // 1. Append Stock Change Event
      const newChange: StockChange = {
        id: generateChangeId(),
        productId: product.id,
        quantityChange: stockChangeAmount
      };

      const newPendingStockChanges = [...state.pendingStockChanges, newChange];

      // 2. Update Items
      const existingItemIndex = state.items.findIndex((item) => item.productId === product.id);
      let newItems = [...state.items];

      if (existingItemIndex >= 0) {
        const existingItem = newItems[existingItemIndex];
        let newQuantity = existingItem.quantity + qtyToAdd;
        let newWeight = existingItem.weight;
        let newTotalPrice = 0;

        if (existingItem.measurementType === 'WEIGHT' && options?.weight) {
          newWeight = (existingItem.weight || 0) + options.weight;
          const weightInKg = newWeight / 1000;
          newTotalPrice = existingItem.product.price * weightInKg;
          newQuantity = 1;
        } else {
          newTotalPrice = newQuantity * existingItem.price;
        }

        newItems[existingItemIndex] = {
          ...existingItem,
          quantity: newQuantity,
          totalPrice: newTotalPrice,
          weight: newWeight
        };
      } else {
        let price = product.price;
        let totalPrice = product.price * qtyToAdd;

        if (options?.measurementType === 'WEIGHT' && options.weight) {
          const weightInKg = options.weight / 1000;
          price = product.price * weightInKg;
          totalPrice = price;
        }

        newItems.push({
          productId: product.id,
          product,
          quantity: qtyToAdd,
          price,
          totalPrice,
          weight: options?.weight,
          measurementType: options?.measurementType || 'UNIT',
        });
      }

      return {
        ...state,
        items: newItems,
        pendingStockChanges: newPendingStockChanges
      };
    }

    case 'REMOVE_ITEM': {
      const { productId } = action.payload;
      const itemToRemove = state.items.find(item => item.productId === productId);

      if (!itemToRemove) return state;

      let stockRestoreAmount = itemToRemove.quantity;
      if (itemToRemove.measurementType === 'WEIGHT' && itemToRemove.weight) {
        stockRestoreAmount = itemToRemove.weight;
      }

      const newChange: StockChange = {
        id: generateChangeId(),
        productId,
        quantityChange: stockRestoreAmount
      };

      return {
        ...state,
        items: state.items.filter(item => item.productId !== productId),
        pendingStockChanges: [...state.pendingStockChanges, newChange]
      };
    }

    case 'UPDATE_QUANTITY': {
      const { productId, quantity } = action.payload;

      if (quantity <= 0) {
        // Reuse REMOVE_ITEM logic
        const itemToRemove = state.items.find(item => item.productId === productId);
        if (!itemToRemove) return state;

        let stockRestoreAmount = itemToRemove.quantity;
        if (itemToRemove.measurementType === 'WEIGHT' && itemToRemove.weight) {
          stockRestoreAmount = itemToRemove.weight;
        }

        const newChange: StockChange = {
          id: generateChangeId(),
          productId,
          quantityChange: stockRestoreAmount
        };

        return {
          ...state,
          items: state.items.filter(item => item.productId !== productId),
          pendingStockChanges: [...state.pendingStockChanges, newChange]
        };
      }

      const currentItem = state.items.find(item => item.productId === productId);
      if (!currentItem) return state;

      const quantityDifference = quantity - currentItem.quantity;
      const stockChange = -quantityDifference;

      const newChange: StockChange = {
        id: generateChangeId(),
        productId,
        quantityChange: stockChange
      };

      const newItems = state.items.map(item =>
        item.productId === productId
          ? { ...item, quantity, totalPrice: quantity * item.price }
          : item
      );

      return {
        ...state,
        items: newItems,
        pendingStockChanges: [...state.pendingStockChanges, newChange]
      };
    }

    case 'SET_PAYMENT_MODE':
      return { ...state, paymentMode: action.payload.mode };

    case 'CLEAR_BILL':
      return { ...state, items: [], paymentMode: 'cash', pendingStockChanges: [] };

    case 'UPDATE_ITEM_PRICE':
      return {
        ...state,
        items: state.items.map(item =>
          item.productId === action.payload.productId
            ? { ...item, price: action.payload.newPrice, totalPrice: action.payload.newPrice * item.quantity }
            : item
        )
      };

    case 'REMOVE_ITEMS_BY_IDS':
      return {
        ...state,
        items: state.items.filter(item => !action.payload.productIds.includes(item.productId))
      };

    case 'REMOVE_PROCESSED_CHANGES':
      return {
        ...state,
        pendingStockChanges: state.pendingStockChanges.filter(change => !action.payload.changeIds.includes(change.id))
      };

    case 'CLEAR_ALL_CHANGES':
      return { ...state, pendingStockChanges: [] };

    default:
      return state;
  }
}

interface BillingContextType {
  items: CartItem[];
  paymentMode: PaymentMode;
  addItem: (product: Product, options?: { quantity?: number; weight?: number; measurementType?: 'UNIT' | 'WEIGHT' }) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  setPaymentMode: (mode: PaymentMode) => void;
  clearBill: () => void;
  getTotal: () => number;
  updateItemPrice?: (productId: string, newPrice: number) => void;
  removeItemsByProductIds: (productIds: string[]) => void;
  getPendingStockChanges: () => StockChange[];
  removeProcessedStockChanges: (changeIds: string[]) => void;
}

const BillingContext = createContext<BillingContextType | undefined>(undefined);

export function BillingProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(billingReducer, initialState);

  const addItem = (product: Product, options?: { quantity?: number; weight?: number; measurementType?: 'UNIT' | 'WEIGHT' }) => {
    dispatch({ type: 'ADD_ITEM', payload: { product, options } });
  };

  const removeItem = (productId: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: { productId } });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { productId, quantity } });
  };

  const setPaymentMode = (mode: PaymentMode) => {
    dispatch({ type: 'SET_PAYMENT_MODE', payload: { mode } });
  };

  const clearBill = () => {
    dispatch({ type: 'CLEAR_BILL' });
  };

  const getTotal = () => {
    return state.items.reduce((sum, item) => sum + item.totalPrice, 0);
  };

  const updateItemPrice = (productId: string, newPrice: number) => {
    dispatch({ type: 'UPDATE_ITEM_PRICE', payload: { productId, newPrice } });
  };

  const removeItemsByProductIds = (productIds: string[]) => {
    dispatch({ type: 'REMOVE_ITEMS_BY_IDS', payload: { productIds } });
  };

  const getPendingStockChanges = () => {
    return state.pendingStockChanges;
  };

  const removeProcessedStockChanges = (changeIds: string[]) => {
    dispatch({ type: 'REMOVE_PROCESSED_CHANGES', payload: { changeIds } });
  };

  return (
    <BillingContext.Provider
      value={{
        items: state.items,
        paymentMode: state.paymentMode,
        addItem,
        removeItem,
        updateQuantity,
        setPaymentMode,
        clearBill,
        getTotal,
        updateItemPrice,
        removeItemsByProductIds,
        getPendingStockChanges,
        removeProcessedStockChanges,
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
