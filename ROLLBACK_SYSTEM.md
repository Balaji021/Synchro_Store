// Service Selector - Allows switching between TypeScript and Spring Boot services
// This is the main entry point for all service calls

import { 
  getProducts as tsGetProducts, 
  getInventory as tsGetInventory,
  updateInventoryItem as tsUpdateInventoryItem,
  subscribeToInventory as tsSubscribeToInventory
} from './database';

import { 
  getProducts as sbGetProducts, 
  getInventory as sbGetInventory,
  updateInventoryItem as sbUpdateInventoryItem,
  subscribeToInventory as sbSubscribeToInventory
} from './databaseSpringBoot';

import { 
  getTamilProducts as tsGetTamilProducts, 
  getTamilInventory as tsGetTamilInventory,
  updateTamilInventoryItem as tsUpdateTamilInventoryItem,
  subscribeToTamilInventory as tsSubscribeToTamilInventory
} from './tamilDatabase';

import { 
  getTamilProducts as sbGetTamilProducts, 
  getTamilInventory as sbGetTamilInventory,
  updateTamilInventoryItem as sbUpdateTamilInventoryItem,
  subscribeToTamilInventory as sbSubscribeToTamilInventory
} from './tamilDatabaseSpringBoot';

// Service mode configuration
type ServiceMode = 'typescript' | 'springboot';

// Get current service mode from environment or localStorage
const getServiceMode = (): ServiceMode => {
  // Check environment variable first
  if (import.meta.env.VITE_SERVICE_MODE) {
    return import.meta.env.VITE_SERVICE_MODE as ServiceMode;
  }
  
  // Check localStorage
  const stored = localStorage.getItem('serviceMode');
  if (stored && (stored === 'typescript' || stored === 'springboot')) {
    return stored as ServiceMode;
  }
  
  // Default to TypeScript for safety
  return 'typescript';
};

// Current service mode
const currentMode = getServiceMode();

// Service selector functions
export const productService = {
  getProducts: currentMode === 'typescript' ? tsGetProducts : sbGetProducts,
  updateInventoryItem: currentMode === 'typescript' ? tsUpdateInventoryItem : sbUpdateInventoryItem,
  subscribeToInventory: currentMode === 'typescript' ? tsSubscribeToInventory : sbSubscribeToInventory,
};

export const inventoryService = {
  getInventory: currentMode === 'typescript' ? tsGetInventory : sbGetInventory,
  updateInventoryItem: currentMode === 'typescript' ? tsUpdateInventoryItem : sbUpdateInventoryItem,
  subscribeToInventory: currentMode === 'typescript' ? tsSubscribeToInventory : sbSubscribeToInventory,
};

export const tamilProductService = {
  getTamilProducts: currentMode === 'typescript' ? tsGetTamilProducts : sbGetTamilProducts,
  getTamilInventory: currentMode === 'typescript' ? tsGetTamilInventory : sbGetTamilInventory,
  updateTamilInventoryItem: currentMode === 'typescript' ? tsUpdateTamilInventoryItem : sbUpdateTamilInventoryItem,
  subscribeToTamilInventory: currentMode === 'typescript' ? tsSubscribeToTamilInventory : sbSubscribeToTamilInventory,
};

// Utility functions for switching modes
export const switchToTypeScript = () => {
  localStorage.setItem('serviceMode', 'typescript');
  window.location.reload(); // Reload to apply changes
};

export const switchToSpringBoot = () => {
  localStorage.setItem('serviceMode', 'springboot');
  window.location.reload(); // Reload to apply changes
};

export const getCurrentServiceMode = (): ServiceMode => currentMode;

// Export for debugging
export const serviceModeDebug = {
  currentMode,
  isTypeScript: currentMode === 'typescript',
  isSpringBoot: currentMode === 'springboot',
  switchToTypeScript,
  switchToSpringBoot,
};

// Default export
export default {
  productService,
  inventoryService,
  tamilProductService,
  getCurrentServiceMode,
  switchToTypeScript,
  switchToSpringBoot,
};
