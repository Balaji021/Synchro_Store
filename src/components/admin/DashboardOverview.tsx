import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  Package, 
  DollarSign, 
  ShoppingCart, 
  AlertTriangle,
  Users,
  BarChart3,
  Clock,
  Star,
  Sparkles,
  Crown
} from 'lucide-react';
import { getDashboardMetrics, DashboardMetrics } from '@/services/dashboardService';
import { useLanguage } from '@/context/LanguageContext';
import { toast } from 'sonner';

// Format price in INR
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

// Format date
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

export function DashboardOverview() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    const loadMetrics = async () => {
      try {
        setLoading(true);
        const data = await getDashboardMetrics('1');
        setMetrics(data);
      } catch (error) {
        console.error('Error loading dashboard metrics:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    loadMetrics();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="relative">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-500/20 border-t-emerald-500"></div>
          <Sparkles className="absolute top-0 right-0 h-4 w-4 text-emerald-500 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <div className="flex flex-col items-center gap-2">
          <AlertTriangle className="h-8 w-8 text-red-500" />
          <span>{t('dashboard.failed_to_load')}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
            {t('dashboard.overview')}
          </h2>
          <p className="text-slate-600 mt-1">{t('dashboard.real_time_intelligence')}</p>
        </div>
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-emerald-500 animate-pulse" />
          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
            {t('dashboard.live_data')}
          </Badge>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="relative overflow-hidden border-0 shadow-xl bg-gradient-to-br from-emerald-50 to-emerald-100">
          <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-200/30 rounded-full -mr-10 -mt-10"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative">
            <CardTitle className="text-sm font-medium text-emerald-800">{t('dashboard.total_revenue')}</CardTitle>
            <div className="p-2 bg-emerald-500 rounded-lg">
              <DollarSign className="h-5 w-5 text-white" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-3xl font-bold text-emerald-900">{formatPrice(metrics.totalRevenue)}</div>
            <p className="text-xs text-emerald-700 mt-1">
              {t('dashboard.all_time_revenue')}
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-0 shadow-xl bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="absolute top-0 right-0 w-20 h-20 bg-blue-200/30 rounded-full -mr-10 -mt-10"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative">
            <CardTitle className="text-sm font-medium text-blue-800">{t('dashboard.todays_revenue')}</CardTitle>
            <div className="p-2 bg-blue-500 rounded-lg">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-3xl font-bold text-blue-900">{formatPrice(metrics.todayRevenue)}</div>
            <p className="text-xs text-blue-700 mt-1">
              {t('dashboard.revenue_today')}
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-0 shadow-xl bg-gradient-to-br from-purple-50 to-purple-100">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-200/30 rounded-full -mr-10 -mt-10"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative">
            <CardTitle className="text-sm font-medium text-purple-800">{t('dashboard.total_stock_delivered')}</CardTitle>
            <div className="p-2 bg-purple-500 rounded-lg">
              <Package className="h-5 w-5 text-white" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-3xl font-bold text-purple-900">{metrics.totalStockDelivered.toLocaleString()}</div>
            <p className="text-xs text-purple-700 mt-1">
              {t('dashboard.total_items_sold')}
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-0 shadow-xl bg-gradient-to-br from-orange-50 to-orange-100">
          <div className="absolute top-0 right-0 w-20 h-20 bg-orange-200/30 rounded-full -mr-10 -mt-10"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative">
            <CardTitle className="text-sm font-medium text-orange-800">{t('dashboard.todays_stock_delivered')}</CardTitle>
            <div className="p-2 bg-orange-500 rounded-lg">
              <ShoppingCart className="h-5 w-5 text-white" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-3xl font-bold text-orange-900">{metrics.todayStockDelivered.toLocaleString()}</div>
            <p className="text-xs text-orange-700 mt-1">
              {t('dashboard.items_sold_today')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-slate-700">{t('dashboard.total_orders')}</CardTitle>
            <div className="p-2 bg-slate-100 rounded-lg">
              <ShoppingCart className="h-5 w-5 text-slate-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{metrics.totalOrders.toLocaleString()}</div>
            <p className="text-xs text-slate-600">
              {metrics.todayOrders} {t('dashboard.today_orders')}
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-slate-700">{t('dashboard.average_order_value')}</CardTitle>
            <div className="p-2 bg-slate-100 rounded-lg">
              <BarChart3 className="h-5 w-5 text-slate-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{formatPrice(metrics.averageOrderValue)}</div>
            <p className="text-xs text-slate-600">
              {t('dashboard.per_order_average')}
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-slate-700">{t('dashboard.low_stock_alerts')}</CardTitle>
            <div className="p-2 bg-slate-100 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-slate-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{metrics.lowStockItems.length}</div>
            <p className="text-xs text-slate-600">
              {t('dashboard.items_need_restocking')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Frequently Sold Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              <span className="text-slate-800">{t('dashboard.frequently_sold_products')}</span>
              <Sparkles className="h-4 w-4 text-emerald-500 animate-pulse" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {metrics.frequentlySoldProducts.slice(0, 5).map((product, index) => (
                <div key={product.productId} className="flex items-center justify-between p-3 rounded-lg bg-slate-50/50 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-sm shadow-lg">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">{product.productName}</p>
                      <p className="text-sm text-slate-600">{product.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900">{product.totalSold} units</p>
                    <p className="text-sm text-emerald-600 font-medium">{formatPrice(product.totalRevenue)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Low Stock Alerts */}
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              <span className="text-slate-800">{t('dashboard.low_stock_items')}</span>
              {metrics.lowStockItems.length > 0 && (
                <Badge className="bg-red-100 text-red-800 border-red-200 animate-pulse">
                  {metrics.lowStockItems.length}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {metrics.lowStockItems.slice(0, 5).map((item) => (
                <div key={item.productId} className="flex items-center justify-between p-3 rounded-lg bg-red-50/50 hover:bg-red-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <Badge variant="destructive" className="text-xs bg-red-500 text-white">
                      Low Stock
                    </Badge>
                    <div>
                      <p className="font-semibold text-slate-800">{item.productName}</p>
                      <p className="text-sm text-slate-600">{item.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-red-600">{item.currentStock}</p>
                    <p className="text-sm text-slate-600">Min: {item.lowStockThreshold}</p>
                  </div>
                </div>
              ))}
              {metrics.lowStockItems.length === 0 && (
                <div className="text-center py-8">
                  <Crown className="h-12 w-12 text-emerald-500 mx-auto mb-2" />
                  <p className="text-slate-600 font-medium">{t('dashboard.all_items_well_stocked')}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-500" />
            <span className="text-slate-800">{t('dashboard.recent_orders')}</span>
            <Sparkles className="h-4 w-4 text-emerald-500 animate-pulse" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {metrics.recentOrders.slice(0, 5).map((order) => (
              <div key={order.id} className="flex items-center justify-between p-4 rounded-lg bg-slate-50/50 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-8 bg-gradient-to-b from-blue-500 to-blue-600 rounded-full"></div>
                  <div>
                    <p className="font-semibold text-slate-800">{order.billNumber}</p>
                    <p className="text-sm text-slate-600">{order.customerName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900">{formatPrice(order.totalAmount)}</p>
                  <p className="text-sm text-slate-600">{formatDate(order.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
