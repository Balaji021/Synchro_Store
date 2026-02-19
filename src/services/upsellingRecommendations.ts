import { supabase } from '@/lib/supabase';
import { Product } from '@/types';

interface ProductAssociation {
  productId: string;
  associatedProductId: string;
  frequency: number;
  confidence: number;
}

interface UpsellingRecommendation {
  productId: string;
  productName: string;
  productPrice: number;
  productCategory: string;
  recommendationReason: string;
  confidence: number;
  frequency: number;
}

// Fetch real billing data to find product associations
export const getProductAssociations = async (days: number = 30): Promise<ProductAssociation[]> => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await supabase
      .from('bills')
      .select(`
        bill_items (
          product_id,
          quantity
        )
      `)
      .gte('created_at', startDate.toISOString())
      .eq('status', 'completed');

    if (error) throw error;
    if (!data || data.length === 0) return [];

    // Analyze which products are frequently bought together
    const associations: Map<string, Map<string, number>> = new Map();

    data.forEach(bill => {
      const items = bill.bill_items || [];
      const productIds = items.map(item => item.product_id);
      
      // Find all pairs of products bought together
      for (let i = 0; i < productIds.length; i++) {
        for (let j = i + 1; j < productIds.length; j++) {
          const id1 = productIds[i];
          const id2 = productIds[j];
          
          // Add association both ways
          if (!associations.has(id1)) associations.set(id1, new Map());
          if (!associations.has(id2)) associations.set(id2, new Map());
          
          const current1 = associations.get(id1)!.get(id2) || 0;
          const current2 = associations.get(id2)!.get(id1) || 0;
          
          associations.get(id1)!.set(id2, current1 + 1);
          associations.get(id2)!.set(id1, current2 + 1);
        }
      }
    });

    // Convert to array and calculate confidence
    const totalBills = data.length;
    const result: ProductAssociation[] = [];

    associations.forEach((associatedProducts, productId) => {
      associatedProducts.forEach((frequency, associatedProductId) => {
        const confidence = (frequency / totalBills) * 100;
        result.push({
          productId,
          associatedProductId,
          frequency,
          confidence
        });
      });
    });

    // Sort by confidence and frequency
    return result.sort((a, b) => b.confidence - a.confidence);
  } catch (error) {
    console.error('Error fetching product associations:', error);
    return [];
  }
};

// Get upselling recommendations for a specific product
export const getUpsellingRecommendations = async (productId: string): Promise<UpsellingRecommendation[]> => {
  try {
    // Get product associations
    const associations = await getProductAssociations();
    
    // Filter associations for the specific product
    const productAssociations = associations
      .filter(assoc => assoc.productId === productId)
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 5); // Top 5 recommendations

    if (productAssociations.length === 0) {
      return [];
    }

    // Get product details for associated products
    const associatedProductIds = productAssociations.map(assoc => assoc.associatedProductId);
    
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .in('id', associatedProductIds)
      .eq('is_active', true);

    if (error) throw error;
    if (!products || products.length === 0) return [];

    // Map to recommendations
    const recommendations: UpsellingRecommendation[] = productAssociations.map(association => {
      const product = products.find(p => p.id === association.associatedProductId);
      if (!product) return null;

      const reason = generateRecommendationReason(association.confidence, association.frequency);
      
      return {
        productId: product.id,
        productName: product.name,
        productPrice: product.price,
        productCategory: product.category,
        recommendationReason: reason,
        confidence: Math.round(association.confidence),
        frequency: association.frequency
      };
    }).filter(Boolean) as UpsellingRecommendation[];

    return recommendations;
  } catch (error) {
    console.error('Error getting upselling recommendations:', error);
    return [];
  }
};

// Generate human-readable recommendation reason
const generateRecommendationReason = (confidence: number, frequency: number): string => {
  if (confidence >= 70) {
    return `Very frequently bought together (${frequency} times). Strong upselling opportunity.`;
  } else if (confidence >= 50) {
    return `Often purchased together (${frequency} times). Good upselling potential.`;
  } else if (confidence >= 30) {
    return `Sometimes bought together (${frequency} times). Moderate upselling chance.`;
  } else {
    return `Occasionally bought together (${frequency} times). Consider for bundle offers.`;
  }
};

// Get general upselling suggestions based on popular combinations
export const getGeneralUpsellingSuggestions = async (): Promise<UpsellingRecommendation[]> => {
  try {
    const associations = await getProductAssociations();
    
    // Get top associations across all products
    const topAssociations = associations
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 10);

    if (topAssociations.length === 0) {
      return [];
    }

    // Get product details
    const productIds = [...new Set(topAssociations.map(assoc => [assoc.productId, assoc.associatedProductId]).flat())];
    
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .in('id', productIds)
      .eq('is_active', true);

    if (error) throw error;
    if (!products || products.length === 0) return [];

    // Create recommendations for the most popular combinations
    const suggestions: UpsellingRecommendation[] = topAssociations.map(association => {
      const product = products.find(p => p.id === association.associatedProductId);
      if (!product) return null;

      const reason = generateRecommendationReason(association.confidence, association.frequency);
      
      return {
        productId: product.id,
        productName: product.name,
        productPrice: product.price,
        productCategory: product.category,
        recommendationReason: reason,
        confidence: Math.round(association.confidence),
        frequency: association.frequency
      };
    }).filter(Boolean) as UpsellingRecommendation[];

    return suggestions.slice(0, 5); // Return top 5 suggestions
  } catch (error) {
    console.error('Error getting general upselling suggestions:', error);
    return [];
  }
};

// Get category-based upselling suggestions
export const getCategoryBasedSuggestions = async (category: string): Promise<UpsellingRecommendation[]> => {
  try {
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .eq('category', category)
      .eq('is_active', true)
      .order('price', { ascending: true })
      .limit(10);

    if (error) throw error;
    if (!products || products.length === 0) return [];

    // Get sales data for these products
    const productIds = products.map(p => p.id);
    
    const { data: billItems, error: itemsError } = await supabase
      .from('bill_items')
      .select('product_id, quantity')
      .in('product_id', productIds);

    if (itemsError) throw itemsError;

    // Calculate popularity based on quantity sold
    const productPopularity = new Map<string, number>();
    billItems?.forEach(item => {
      const current = productPopularity.get(item.product_id) || 0;
      productPopularity.set(item.product_id, current + item.quantity);
    });

    // Create recommendations for popular products in the same category
    const suggestions: UpsellingRecommendation[] = products
      .sort((a, b) => (productPopularity.get(b.id) || 0) - (productPopularity.get(a.id) || 0))
      .slice(0, 5)
      .map(product => {
        const popularity = productPopularity.get(product.id) || 0;
        const confidence = Math.min(95, (popularity / 10) * 20); // Scale confidence based on popularity
        
        return {
          productId: product.id,
          productName: product.name,
          productPrice: product.price,
          productCategory: product.category,
          recommendationReason: `Popular ${category.toLowerCase()} item with ${popularity} units sold. Good category match.`,
          confidence: Math.round(confidence),
          frequency: popularity
        };
      });

    return suggestions;
  } catch (error) {
    console.error('Error getting category-based suggestions:', error);
    return [];
  }
};
