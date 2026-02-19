// Demand forecasting service using ONLY real billing history

import { predictDemandFromHistory } from './billingHistory';

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  isActive: boolean;
}

interface ForecastResult {
  predictedDemand: number;
  confidence: number;
  recommendation: string;
  reasoning: string;
}

// Generate demand forecast using ONLY real billing data (minimum 5 bills required)
export const predictDemand = async (product: Product): Promise<ForecastResult | null> => {
  try {
    // Get prediction from real billing history only
    const historicalPrediction = await predictDemandFromHistory(product.id);
    
    if (historicalPrediction.predictedDemand === 0) {
      // No sufficient billing data (less than 5 bills)
      return null; // Return null instead of simulation
    }
    
    // Generate recommendation based on real data
    const recommendation = generateRecommendation(historicalPrediction.predictedDemand, historicalPrediction.confidence);
    
    return {
      predictedDemand: historicalPrediction.predictedDemand,
      confidence: historicalPrediction.confidence,
      recommendation,
      reasoning: historicalPrediction.reasoning
    };
    
  } catch (error) {
    console.error('Error in demand prediction:', error);
    return null; // Return null on error instead of fallback simulation
  }
};

// Generate recommendations based on demand and confidence
const generateRecommendation = (predictedDemand: number, confidence: number): string => {
  let recommendation = '';
  
  if (predictedDemand < 20) {
    recommendation = 'Maintain current stock levels. Monitor closely.';
  } else if (predictedDemand < 50) {
    recommendation = 'Restock by mid-week to avoid shortages.';
  } else if (predictedDemand < 80) {
    recommendation = 'Restock by early week. Consider increasing order quantity.';
  } else {
    recommendation = 'Restock immediately and increase safety stock.';
  }
  
  // Add confidence-based recommendations
  if (confidence < 70) {
    recommendation += ' Limited data - verify with recent sales trends.';
  } else if (confidence > 85) {
    recommendation += ' Strong data pattern - plan inventory accordingly.';
  }
  
  return recommendation;
};

// Get demand trend (for future enhancements)
export const getDemandTrend = (productId: string): 'increasing' | 'stable' | 'decreasing' => {
  // Simplified trend calculation based on product ID hash
  const hash = productId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const trend = hash % 3;
  
  switch (trend) {
    case 0: return 'increasing';
    case 1: return 'stable';
    case 2: return 'decreasing';
    default: return 'stable';
  }
};

// Format forecast result for display
export const formatForecastResult = (result: ForecastResult): string => {
  return `Predicted demand for next week: ${result.predictedDemand} units. Confidence: ${result.confidence}%. ${result.recommendation}`;
};
