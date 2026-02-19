import { supabase } from '@/lib/supabase';

interface BillItem {
  product_id: string;
  quantity: number;
  price: number;
  created_at: string;
}

interface HistoricalData {
  productId: string;
  dailySales: { date: string; quantity: number }[];
  weeklyAverage: number;
  trend: 'increasing' | 'stable' | 'decreasing';
  seasonality: number;
}

// Fetch billing history for a specific product - requires minimum 5 bills
export const getProductBillingHistory = async (productId: string): Promise<HistoricalData | null> => {
  try {
    const { data, error } = await supabase
      .from('bill_items')
      .select(`
        quantity,
        created_at,
        products!inner(
          id,
          name
        )
      `)
      .eq('product_id', productId)
      .order('created_at', { ascending: true })
      .limit(100); // Get recent bills, no time limit

    if (error) throw error;
    if (!data || data.length < 5) return null; // Require minimum 5 bills

    // Group sales by day
    const dailySales = data.reduce((acc: { [key: string]: number }, item) => {
      const date = new Date(item.created_at).toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + item.quantity;
      return acc;
    }, {});

    // Convert to array format
    const salesArray = Object.entries(dailySales).map(([date, quantity]) => ({
      date,
      quantity
    }));

    // Calculate weekly average based on available data
    const weeklyAverage = salesArray.reduce((sum, day) => sum + day.quantity, 0) / Math.max(1, salesArray.length);

    // Calculate trend
    const trend = calculateTrend(salesArray);

    // Calculate seasonality (simplified)
    const seasonality = calculateSeasonality(salesArray);

    return {
      productId,
      dailySales: salesArray,
      weeklyAverage,
      trend,
      seasonality
    };
  } catch (error) {
    console.error('Error fetching billing history:', error);
    return null;
  }
};

// Calculate trend from historical data
const calculateTrend = (sales: { date: string; quantity: number }[]): 'increasing' | 'stable' | 'decreasing' => {
  if (sales.length < 7) return 'stable';

  const recentAvg = sales.slice(-7).reduce((sum, day) => sum + day.quantity, 0) / 7;
  const olderAvg = sales.slice(0, 7).reduce((sum, day) => sum + day.quantity, 0) / 7;

  const changePercent = ((recentAvg - olderAvg) / olderAvg) * 100;

  if (changePercent > 10) return 'increasing';
  if (changePercent < -10) return 'decreasing';
  return 'stable';
};

// Calculate seasonality factor
const calculateSeasonality = (sales: { date: string; quantity: number }[]): number => {
  if (sales.length < 14) return 1.0;

  const currentWeek = sales.slice(-7).reduce((sum, day) => sum + day.quantity, 0);
  const previousWeek = sales.slice(-14, -7).reduce((sum, day) => sum + day.quantity, 0);

  return previousWeek > 0 ? currentWeek / previousWeek : 1.0;
};

// Predict demand based on historical data only
export const predictDemandFromHistory = async (productId: string): Promise<{
  predictedDemand: number;
  confidence: number;
  reasoning: string;
}> => {
  const history = await getProductBillingHistory(productId);

  if (!history) {
    // No historical data or insufficient bills (less than 5)
    return {
      predictedDemand: 0,
      confidence: 0,
      reasoning: 'Insufficient billing data. Product must have at least 5 sales transactions to generate forecast.'
    };
  }

  // Base prediction on historical average
  let basePrediction = history.weeklyAverage;

  // Apply trend adjustment
  const trendMultiplier = history.trend === 'increasing' ? 1.1 : 
                          history.trend === 'decreasing' ? 0.9 : 1.0;
  basePrediction *= trendMultiplier;

  // Apply seasonality
  basePrediction *= history.seasonality;

  // Add small randomness for realism (±10%)
  const randomFactor = 0.9 + Math.random() * 0.2;
  basePrediction *= randomFactor;

  // Calculate confidence based on data quality
  let confidence = 70; // Base confidence for having 5+ bills
  
  // More bills = higher confidence
  const totalBills = history.dailySales.reduce((sum, day) => sum + day.quantity, 0);
  if (totalBills >= 50) confidence += 15;
  else if (totalBills >= 20) confidence += 10;
  else if (totalBills >= 10) confidence += 5;

  // Consistent sales pattern = higher confidence
  const variance = calculateVariance(history.dailySales.map(d => d.quantity));
  if (variance < history.weeklyAverage * 0.3) confidence += 10;

  confidence = Math.min(95, confidence);

  const reasoning = `Based on ${history.dailySales.length} days with ${totalBills} total units sold. ` +
                   `Average weekly sales: ${history.weeklyAverage.toFixed(1)} units. ` +
                   `Trend: ${history.trend}. ` +
                   `Recent seasonality: ${(history.seasonality * 100).toFixed(0)}%.`;

  return {
    predictedDemand: Math.round(basePrediction),
    confidence,
    reasoning
  };
};

// Calculate variance for confidence scoring
const calculateVariance = (values: number[]): number => {
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
  return squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
};

// Get all products with billing history
export const getProductsHistory = async (productIds: string[]): Promise<Map<string, HistoricalData>> => {
  const historyMap = new Map<string, HistoricalData>();

  for (const productId of productIds) {
    const history = await getProductBillingHistory(productId);
    if (history) {
      historyMap.set(productId, history);
    }
  }

  return historyMap;
};
