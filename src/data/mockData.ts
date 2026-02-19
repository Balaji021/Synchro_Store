import { Product, InventoryItem, Bill, Vendor } from '@/types';

export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Fresh Apples',
    code: 'PRD001',
    price: 2.50,
    image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=200&h=200&fit=crop',
    category: 'Fruits',
    isActive: true,
  },
  {
    id: '2',
    name: 'Organic Bananas',
    code: 'PRD002',
    price: 1.80,
    image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=200&h=200&fit=crop',
    category: 'Fruits',
    isActive: true,
  },
  {
    id: '3',
    name: 'Whole Milk',
    code: 'PRD003',
    price: 3.00,
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200&h=200&fit=crop',
    category: 'Dairy',
    isActive: true,
  },
  {
    id: '4',
    name: 'Sourdough Bread',
    code: 'PRD004',
    price: 4.50,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&h=200&fit=crop',
    category: 'Bakery',
    isActive: true,
  },
  {
    id: '5',
    name: 'Free-Range Eggs',
    code: 'PRD005',
    price: 5.20,
    image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=200&h=200&fit=crop',
    category: 'Dairy',
    isActive: true,
  },
  {
    id: '6',
    name: 'Cheddar Cheese',
    code: 'PRD006',
    price: 6.00,
    image: 'https://images.unsplash.com/photo-1618164436241-4473940d1f5c?w=200&h=200&fit=crop',
    category: 'Dairy',
    isActive: true,
  },
  {
    id: '7',
    name: 'Chicken Breast',
    code: 'PRD007',
    price: 8.50,
    image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200&h=200&fit=crop',
    category: 'Meat',
    isActive: true,
  },
  {
    id: '8',
    name: 'Tomato Sauce',
    code: 'PRD008',
    price: 2.80,
    image: 'https://images.unsplash.com/photo-1472476443507-c7a5948772fc?w=200&h=200&fit=crop',
    category: 'Condiments',
    isActive: true,
  },
];

export const mockInventory: InventoryItem[] = mockProducts.map((product, index) => ({
  id: `inv-${product.id}`,
  productId: product.id,
  product,
  quantity: [150, 15, 80, 40, 60, 25, 30, 100][index] || 50,
  lowStockThreshold: 20,
  lastUpdated: new Date().toISOString(),
}));

export const mockBills: Bill[] = [
  {
    id: '1',
    billNumber: 'INV-1701234567890',
    date: '2024-01-15T10:30:00Z',
    items: [
      {
        productId: '1',
        product: mockProducts[0],
        quantity: 3,
        price: 2.50,
        total: 7.50,
      },
      {
        productId: '3',
        product: mockProducts[2],
        quantity: 2,
        price: 3.00,
        total: 6.00,
      },
    ],
    totalAmount: 13.50,
    paymentMode: 'cash',
    vendorId: '2',
    vendorName: 'Vendor User',
  },
  {
    id: '2',
    billNumber: 'INV-1701234567891',
    date: '2024-01-15T11:45:00Z',
    items: [
      {
        productId: '4',
        product: mockProducts[3],
        quantity: 1,
        price: 4.50,
        total: 4.50,
      },
    ],
    totalAmount: 4.50,
    paymentMode: 'card',
    vendorId: '2',
    vendorName: 'Vendor User',
  },
];

export const mockVendors: Vendor[] = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john@synchrostore.com',
    phone: '+1 234 567 8901',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah@synchrostore.com',
    phone: '+1 234 567 8902',
    isActive: true,
    createdAt: '2024-01-05T00:00:00Z',
  },
  {
    id: '3',
    name: 'Mike Wilson',
    email: 'mike@synchrostore.com',
    phone: '+1 234 567 8903',
    isActive: false,
    createdAt: '2024-01-10T00:00:00Z',
  },
];
