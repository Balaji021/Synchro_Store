import { supabase } from '@/lib/supabase';

interface BillAnalysis {
  billId: string;
  billNumber: string;
  totalAmount: number;
  itemCount: number;
  averageItemPrice: number;
  paymentMode: string;
  createdAt: string;
  anomalies: string[];
}

interface AnomalyDetectionResult {
  hasAnomalies: boolean;
  summary: string;
  anomalies: {
    type: 'high_value' | 'unusual_payment' | 'item_count' | 'timing' | 'price_variance';
    severity: 'low' | 'medium' | 'high';
    description: string;
    affectedBills: string[];
  }[];
  analyzedBills: number;
  analysisPeriod: string;
}

// Analyze past 5 bills for anomalies
export const detectBillingAnomalies = async (vendorId?: string): Promise<AnomalyDetectionResult> => {
  try {
    // Get the last 5 completed bills
    const { data: bills, error } = await supabase
      .from('bills')
      .select(`
        *,
        bill_items (
          product_id,
          product_name,
          product_price,
          quantity,
          total_price
        )
      `)
      .eq('status', 'completed')
      .order('created_at', { ascending: false })
      .limit(5);

    if (error) throw error;
    if (!bills || bills.length === 0) {
      return {
        hasAnomalies: false,
        summary: 'No completed bills found for analysis.',
        anomalies: [],
        analyzedBills: 0,
        analysisPeriod: 'Last 5 bills'
      };
    }

    // Filter by vendor if specified
    const filteredBills = vendorId 
      ? bills.filter(bill => bill.vendor_id === vendorId)
      : bills;

    if (filteredBills.length === 0) {
      return {
        hasAnomalies: false,
        summary: 'No completed bills found for this vendor.',
        anomalies: [],
        analyzedBills: 0,
        analysisPeriod: 'Last 5 bills'
      };
    }

    // Analyze each bill
    const billAnalyses: BillAnalysis[] = bills.map(bill => ({
      billId: bill.id,
      billNumber: bill.bill_number,
      totalAmount: bill.total_amount,
      itemCount: bill.bill_items?.length || 0,
      averageItemPrice: bill.total_amount / (bill.bill_items?.length || 1),
      paymentMode: bill.payment_mode,
      createdAt: bill.created_at,
      anomalies: []
    }));

    // Detect anomalies
    const anomalies = detectAnomalies(billAnalyses);

    // Generate summary
    const summary = generateSummary(billAnalyses, anomalies);

    return {
      hasAnomalies: anomalies.length > 0,
      summary,
      anomalies,
      analyzedBills: filteredBills.length,
      analysisPeriod: `Last ${filteredBills.length} bills`
    };

  } catch (error) {
    console.error('Error detecting billing anomalies:', error);
    return {
      hasAnomalies: false,
      summary: 'Error analyzing billing data.',
      anomalies: [],
      analyzedBills: 0,
      analysisPeriod: 'Last 5 bills'
    };
  }
};

// Detect various types of anomalies
const detectAnomalies = (billAnalyses: BillAnalysis[]) => {
  const anomalies: AnomalyDetectionResult['anomalies'] = [];

  if (billAnalyses.length < 2) return anomalies;

  // Calculate statistics
  const totalAmounts = billAnalyses.map(b => b.totalAmount);
  const itemCounts = billAnalyses.map(b => b.itemCount);
  const avgPrices = billAnalyses.map(b => b.averageItemPrice);

  const avgAmount = totalAmounts.reduce((sum, val) => sum + val, 0) / totalAmounts.length;
  const avgItemCount = itemCounts.reduce((sum, val) => sum + val, 0) / itemCounts.length;
  const avgPrice = avgPrices.reduce((sum, val) => sum + val, 0) / avgPrices.length;

  // High value anomalies (bills significantly above average)
  const highValueBills = billAnalyses.filter(bill => 
    bill.totalAmount > avgAmount * 1.5
  );

  if (highValueBills.length > 0) {
    anomalies.push({
      type: 'high_value',
      severity: highValueBills.length > 1 ? 'medium' : 'low',
      description: `${highValueBills.length} bill(s) with unusually high amounts (avg: ₹${avgAmount.toFixed(2)}, high: ₹${highValueBills[0].totalAmount.toFixed(2)})`,
      affectedBills: highValueBills.map(b => b.billNumber)
    });
  }

  // Unusual payment mode anomalies
  const paymentModes = billAnalyses.reduce((acc, bill) => {
    acc[bill.paymentMode] = (acc[bill.paymentMode] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const dominantMode = Object.entries(paymentModes)
    .sort(([,a], [,b]) => b - a)[0]?.[0];

  const unusualPayments = billAnalyses.filter(bill => 
    bill.paymentMode !== dominantMode && paymentModes[bill.paymentMode] === 1
  );

  if (unusualPayments.length > 0) {
    anomalies.push({
      type: 'unusual_payment',
      severity: 'low',
      description: `${unusualPayments.length} bill(s) with unusual payment mode (${unusualPayments.map(b => b.paymentMode).join(', ')})`,
      affectedBills: unusualPayments.map(b => b.billNumber)
    });
  }

  // Item count anomalies
  const unusualItemCountBills = billAnalyses.filter(bill => 
    bill.itemCount > avgItemCount * 2 || bill.itemCount < avgItemCount * 0.5
  );

  if (unusualItemCountBills.length > 0) {
    anomalies.push({
      type: 'item_count',
      severity: unusualItemCountBills.length > 1 ? 'medium' : 'low',
      description: `${unusualItemCountBills.length} bill(s) with unusual item counts (avg: ${avgItemCount.toFixed(1)}, unusual: ${unusualItemCountBills.map(b => b.itemCount).join(', ')})`,
      affectedBills: unusualItemCountBills.map(b => b.billNumber)
    });
  }

  // Timing anomalies (bills at unusual hours)
  const unusualTimingBills = billAnalyses.filter(bill => {
    const hour = new Date(bill.createdAt).getHours();
    return hour < 8 || hour > 22; // Outside business hours
  });

  if (unusualTimingBills.length > 0) {
    anomalies.push({
      type: 'timing',
      severity: 'medium',
      description: `${unusualTimingBills.length} bill(s) created outside business hours (8AM-10PM)`,
      affectedBills: unusualTimingBills.map(b => b.billNumber)
    });
  }

  // Price variance anomalies
  const priceVariance = calculateVariance(avgPrices);
  if (priceVariance > avgPrice * 0.5) {
    anomalies.push({
      type: 'price_variance',
      severity: 'medium',
      description: `High variance in average item prices (avg: ₹${avgPrice.toFixed(2)}, variance: ₹${priceVariance.toFixed(2)})`,
      affectedBills: billAnalyses.map(b => b.billNumber)
    });
  }

  return anomalies;
};

// Calculate variance for anomaly detection
const calculateVariance = (values: number[]): number => {
  const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
  const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
  return squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
};

// Generate summary of analysis
const generateSummary = (billAnalyses: BillAnalysis[], anomalies: AnomalyDetectionResult['anomalies']): string => {
  const totalAmount = billAnalyses.reduce((sum, bill) => sum + bill.totalAmount, 0);
  const totalItems = billAnalyses.reduce((sum, bill) => sum + bill.itemCount, 0);
  const avgAmount = totalAmount / billAnalyses.length;
  const avgItems = totalItems / billAnalyses.length;

  if (anomalies.length === 0) {
    return `Analyzed ${billAnalyses.length} recent bills. Average bill amount: ₹${avgAmount.toFixed(2)}, average items: ${avgItems.toFixed(1)}. No anomalies detected - all transactions appear normal.`;
  }

  const highSeverityCount = anomalies.filter(a => a.severity === 'high').length;
  const mediumSeverityCount = anomalies.filter(a => a.severity === 'medium').length;

  let summary = `Analyzed ${billAnalyses.length} recent bills (avg: ₹${avgAmount.toFixed(2)}, ${avgItems.toFixed(1)} items). `;
  
  if (highSeverityCount > 0) {
    summary += `Found ${highSeverityCount} high severity and ${mediumSeverityCount} medium severity anomalies requiring attention.`;
  } else if (mediumSeverityCount > 0) {
    summary += `Found ${anomalies.length} minor anomalies - monitor for patterns.`;
  } else {
    summary += `Found ${anomalies.length} minor anomalies - generally normal activity.`;
  }

  return summary;
};

// Get detailed bill information for anomaly investigation
export const getBillDetails = async (billId: string) => {
  try {
    const { data, error } = await supabase
      .from('bills')
      .select(`
        *,
        bill_items (
          *,
          products (
            name,
            category,
            price
          )
        )
      `)
      .eq('id', billId)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching bill details:', error);
    return null;
  }
};
