export type UserRole = 'admin' | 'vendor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Product {
  id: string;
  name: string;
  code: string;
  price: number;
  image: string;
  category: string;
  isActive: boolean;
  measurementType?: 'UNIT' | 'WEIGHT';
}

export interface InventoryItem {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
  lowStockThreshold: number;
  lastUpdated: string;
  reorderLevel?: number;
  location?: string;
  status?: 'active' | 'inactive' | 'discontinued';
  lastRestocked?: string;
  supplierName?: string;
  supplierContact?: string;
  vendorId?: string;
}

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  price: number;
  totalPrice: number;
  weight?: number; // in grams for WEIGHT items
  measurementType?: 'UNIT' | 'WEIGHT';
}

export interface BillItem {
  id: string;
  billId: string;
  productId: string;
  productName: string;
  productPrice: number;
  quantity: number;
  totalPrice: number;
  createdAt: string;
}

export interface Bill {
  id: string;
  vendorId: string;
  billNumber: string;
  totalAmount: number;
  paymentMode: 'cash' | 'card' | 'upi';
  status: 'pending' | 'completed' | 'cancelled';
  customerName?: string;
  customerPhone?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  items: BillItem[];
  vendorName: string;
}

export interface Vendor {
  id: string;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
  createdAt: string;
}

export type PaymentMode = 'cash' | 'card' | 'upi';
