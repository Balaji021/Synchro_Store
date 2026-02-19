import { Product } from '@/types';
import { useBilling } from '@/context/BillingContext';
import { cn } from '@/lib/utils';

// Format price in INR
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
};

interface ProductCardProps {
  product: Product;
  stock?: number;
  onStockUpdate?: (productId: string, quantityChange: number) => void;
}

export function ProductCard({ product, stock = 0, onStockUpdate }: ProductCardProps) {
  const { addItem, items, removeItem, updateQuantity } = useBilling();
  const isInCart = items.some((item) => item.productId === product.id);
  const cartQuantity = items.find((item) => item.productId === product.id)?.quantity || 0;

  const handleAddToCart = () => {
    if (stock > 0) {
      addItem(product);
      onStockUpdate?.(product.id, -1);
    }
  };

  const handleCardClick = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (stock > 0) {
      handleAddToCart();
    }
  };

  const handleRemoveFromCart = () => {
    if (cartQuantity > 1) {
      // If more than 1 in cart, just decrease quantity
      updateQuantity(product.id, cartQuantity - 1);
      onStockUpdate?.(product.id, 1); // Increase stock immediately
    } else if (cartQuantity === 1) {
      // If only 1 in cart, remove it completely
      removeItem(product.id);
      onStockUpdate?.(product.id, 1); // Return stock for removed item
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className={cn(
        'product-card group relative',
        isInCart && 'ring-2 ring-primary',
        stock === 0 && 'opacity-50 cursor-not-allowed'
      )}
    >
      {/* Cart quantity indicator */}
      {isInCart && cartQuantity > 0 && (
        <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold z-10">
          {cartQuantity}
        </div>
      )}
      
      <div className="aspect-square rounded-lg overflow-hidden mb-3 bg-muted relative">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <h3 className="font-medium text-foreground truncate">{product.name}</h3>
      <p className="text-sm text-muted-foreground">
        {formatPrice(product.price)}
        {(product.measurementType === 'WEIGHT' || 
          product.name.toLowerCase().includes('tomato') ||
          product.name.toLowerCase().includes('onion') ||
          product.name.toLowerCase().includes('potato') ||
          product.name.toLowerCase().includes('carrot') ||
          product.name.toLowerCase().includes('cabbage') ||
          product.name.toLowerCase().includes('cauliflower') ||
          product.name.toLowerCase().includes('apple') ||
          product.name.toLowerCase().includes('banana') ||
          product.name.toLowerCase().includes('orange') ||
          product.name.toLowerCase().includes('mango') ||
          product.name.toLowerCase().includes('grape') ||
          product.name.toLowerCase().includes('chicken') ||
          product.name.toLowerCase().includes('mutton') ||
          product.name.toLowerCase().includes('beef') ||
          product.name.toLowerCase().includes('fish') ||
          product.name.toLowerCase().includes('meat')
        ) && !(
          product.name.toLowerCase().includes('butter') ||
          product.name.toLowerCase().includes('cheese') ||
          product.name.toLowerCase().includes('milk') ||
          product.name.toLowerCase().includes('cream') ||
          product.name.toLowerCase().includes('yogurt') ||
          product.name.toLowerCase().includes('ghee')
        ) && <span className="text-xs text-gray-500"> /kg</span>}
      </p>
      <div className="mt-1">
        <span className={cn(
          'text-xs font-medium px-2 py-1 rounded-full',
          stock > 5 ? 'bg-green-100 text-green-800' : 
          stock > 0 ? 'bg-yellow-100 text-yellow-800' : 
          'bg-red-100 text-red-800'
        )}>
          Stock: {stock}
        </span>
      </div>
      
      {/* Quick actions for items in cart */}
      {isInCart && (
        <div className="mt-2 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleRemoveFromCart();
            }}
            className="w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center text-xs hover:bg-destructive/80"
          >
            -
          </button>
          <span className="text-xs font-medium">{cartQuantity}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleAddToCart();
            }}
            className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs hover:bg-primary/80 disabled:opacity-50"
            disabled={stock === 0}
          >
            +
          </button>
        </div>
      )}
    </div>
  );
}
