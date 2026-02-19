import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { TrendingUp, Lightbulb, Loader2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { getProducts } from '@/services/database';
import { predictDemand, formatForecastResult } from '@/services/demandForecasting';
import { getUpsellingRecommendations, getGeneralUpsellingSuggestions } from '@/services/upsellingRecommendations';
import { toast } from 'sonner';

export function AITools() {
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [forecastResult, setForecastResult] = useState<string | null>(null);
  const [forecastDetails, setForecastDetails] = useState<any>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const { t } = useLanguage();

  // Load products from database
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const productsData = await getProducts();
        setProducts(productsData);
      } catch (error) {
        console.error('Error loading products:', error);
        toast.error('Failed to load products');
      }
    };

    loadProducts();
  }, []);

  const handleForecast = async () => {
    if (!selectedProduct) {
      toast.error('Please select a product first');
      return;
    }

    setIsLoading(true);
    
    try {
      // Find the selected product
      const product = products.find(p => p.id === selectedProduct);
      if (!product) {
        toast.error('Selected product not found');
        return;
      }

      // Simulate API processing time
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Generate dynamic forecast with real billing history only
      const forecast = await predictDemand(product);
      
      if (!forecast) {
        // No billing data available (less than 5 bills)
        setForecastResult('Insufficient billing data. Product must have at least 5 sales transactions to generate forecast.');
        setForecastDetails(null);
        toast.info('No forecast available: Product needs at least 5 sales transactions');
        return;
      }
      
      const formattedResult = formatForecastResult(forecast);
      setForecastResult(formattedResult);
      setForecastDetails(forecast); // Store detailed forecast data
      
      // Log for debugging
      console.log('Forecast generated for:', product.name, forecast);
      console.log('Forecast based on real billing data');
      
    } catch (error) {
      console.error('Error generating forecast:', error);
      toast.error('Failed to generate demand forecast');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetSuggestions = async () => {
    if (selectedItems.length === 0) {
      toast.error('Please select at least one item');
      return;
    }

    setIsLoading(true);
    
    try {
      // Get upselling recommendations for selected items
      const allRecommendations: any[] = [];
      
      for (const itemId of selectedItems) {
        const recommendations = await getUpsellingRecommendations(itemId);
        allRecommendations.push(...recommendations);
      }
      
      // If no specific recommendations, get general suggestions
      if (allRecommendations.length === 0) {
        const generalSuggestions = await getGeneralUpsellingSuggestions();
        allRecommendations.push(...generalSuggestions);
      }
      
      // Remove duplicates and sort by confidence
      const uniqueRecommendations = allRecommendations
        .filter((rec, index, arr) => arr.findIndex(r => r.productId === rec.productId) === index)
        .sort((a, b) => b.confidence - a.confidence)
        .slice(0, 5); // Top 5 recommendations
      
      // Format suggestions for display
      const formattedSuggestions = uniqueRecommendations.map(rec => 
        `${rec.productName} (${rec.productCategory}) - ${rec.recommendationReason} (${rec.confidence}% confidence)`
      );
      
      setSuggestions(formattedSuggestions);
      
      if (formattedSuggestions.length === 0) {
        toast.info('No upselling suggestions available for selected items');
      }
      
    } catch (error) {
      console.error('Error getting suggestions:', error);
      toast.error('Failed to generate upselling suggestions');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleItem = (productId: string) => {
    setSelectedItems((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('ai_tools.title')}</h1>
        <p className="text-muted-foreground">
          {t('ai_tools.description')}
        </p>
      </div>

      <Tabs defaultValue="forecast" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="forecast">Demand Forecasting</TabsTrigger>
          <TabsTrigger value="upsell">Upselling Recommendations</TabsTrigger>
        </TabsList>

        <TabsContent value="forecast" className="mt-6">
          <div className="bg-card rounded-lg border border-border p-6">
            <h2 className="text-xl font-semibold mb-2">Demand Forecasting</h2>
            <p className="text-muted-foreground mb-6">
              Select a product to forecast its demand for the next period.
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">{t('inventory.product_name')}</label>
                <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleForecast}
                disabled={!selectedProduct || isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <TrendingUp className="h-4 w-4 mr-2" />
                )}
                Generate Forecast
              </Button>

              {forecastResult && (
                <div className="bg-accent rounded-lg p-4 mt-4">
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-primary" />
                    Forecast Result
                  </h4>
                  <p className="text-sm mb-3">{forecastResult}</p>
                  
                  {forecastDetails && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-muted-foreground">Demand Level:</span>
                          <span className={`ml-2 px-2 py-1 rounded text-xs font-medium ${
                            forecastDetails.predictedDemand < 30 ? 'bg-green-100 text-green-800' :
                            forecastDetails.predictedDemand < 60 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {forecastDetails.predictedDemand < 30 ? 'Low' :
                             forecastDetails.predictedDemand < 60 ? 'Medium' : 'High'}
                          </span>
                        </div>
                        <div>
                          <span className="font-medium text-muted-foreground">Confidence:</span>
                          <span className="ml-2">{forecastDetails.confidence}%</span>
                        </div>
                      </div>
                      
                      {forecastDetails.reasoning && (
                        <div className="mt-2 text-sm">
                          <span className="font-medium text-muted-foreground">Analysis:</span>
                          <p className="mt-1 text-muted-foreground">{forecastDetails.reasoning}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="upsell" className="mt-6">
          <div className="bg-card rounded-lg border border-border p-6">
            <h2 className="text-xl font-semibold mb-2">Upselling Recommendations</h2>
            <p className="text-muted-foreground mb-6">
              Select items in a customer's cart to get suggestions for other items they might like.
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-3 block">
                  Customer's Items
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {products.map((product) => (
                    <div key={product.id} className="flex items-center gap-2">
                      <Checkbox
                        id={product.id}
                        checked={selectedItems.includes(product.id)}
                        onCheckedChange={() => toggleItem(product.id)}
                      />
                      <label
                        htmlFor={product.id}
                        className="text-sm cursor-pointer"
                      >
                        {product.name}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleGetSuggestions}
                disabled={selectedItems.length === 0 || isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Lightbulb className="h-4 w-4 mr-2" />
                )}
                Get Recommendations
              </Button>

              {suggestions.length > 0 && (
                <div className="bg-accent rounded-lg p-4 mt-4">
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-primary" />
                    Suggested For You
                  </h4>
                  <ul className="list-disc list-inside text-sm space-y-1">
                    {suggestions.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
