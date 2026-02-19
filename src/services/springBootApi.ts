// Spring Boot API Service for SynchroStore AI
// Replaces the previous database service with Spring Boot backend calls

const API_BASE_URL = 'http://localhost:8082/api';

// Generic API request helper
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, defaultOptions);
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Request Error:', error);
    throw error;
  }
};

// Product Services
export const productService = {
  // Get all active products
  getAllProducts: async () => {
    return apiRequest('/products');
  },

  // Get product by ID
  getProductById: async (id: string) => {
    return apiRequest(`/products/${id}`);
  },

  // Get products by category
  getProductsByCategory: async (category: string) => {
    return apiRequest(`/products/category/${category}`);
  },

  // Get all categories
  getAllCategories: async () => {
    return apiRequest('/products/categories');
  },
};

// Tamil Product Services
export const tamilProductService = {
  // Get all active Tamil products
  getAllTamilProducts: async () => {
    return apiRequest('/tamil-products');
  },

  // Get Tamil product by ID
  getTamilProductById: async (id: string) => {
    return apiRequest(`/tamil-products/${id}`);
  },

  // Get Tamil products by category
  getTamilProductsByCategory: async (categoryTamil: string) => {
    return apiRequest(`/tamil-products/category/${categoryTamil}`);
  },

  // Get all Tamil categories
  getAllTamilCategories: async () => {
    return apiRequest('/tamil-products/categories');
  },
};

// Inventory Services
export const inventoryService = {
  // Get inventory by vendor
  getInventoryByVendor: async (vendorId: string) => {
    return apiRequest(`/inventory/vendor/${vendorId}`);
  },

  // Get inventory by product and vendor
  getInventoryByProduct: async (productId: string, vendorId: string) => {
    return apiRequest(`/inventory/product/${productId}/vendor/${vendorId}`);
  },

  // Update inventory
  updateInventory: async (productId: string, vendorId: string, quantityChange: number) => {
    return apiRequest(`/inventory/product/${productId}/vendor/${vendorId}?quantityChange=${quantityChange}`, {
      method: 'PUT',
    });
  },
};

// Type definitions for Spring Boot responses
export interface Product {
  id: string;
  name: string;
  code: string;
  description: string;
  price: number;
  category: string;
  image: string;
  isActive: boolean;
}

export interface TamilProduct {
  id: string;
  name: string;
  nameTamil: string;
  description: string;
  descriptionTamil: string;
  price: number;
  category: string;
  categoryTamil: string;
  image: string;
  isActive: boolean;
  created_at: string;
}

export interface Inventory {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
  lowStockThreshold: number;
  vendorId: string;
  lastUpdated: string;
}

export interface TamilInventory {
  id: string;
  productId: string;
  product: TamilProduct;
  quantity: number;
  lowStockThreshold: number;
  vendorId: string;
  lastUpdated: string;
}

export default {
  productService,
  tamilProductService,
  inventoryService,
};
