import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/admin/StatsCard';
import { mockBills, mockProducts, mockVendors } from '@/data/mockData';
import { BarChart3, TrendingUp, Package, DollarSign, Users, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Format price in INR
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
};

// Helper to get vendor name by ID
const getVendorName = (vendorId: string) => {
  const vendor = mockVendors.find(v => v.id === vendorId);
  return vendor ? vendor.name : 'Unknown Vendor';
};

// Calculate vendor revenue
export default function AdminReports() {
  const [timeRange, setTimeRange] = useState('all');
  
  // Filter bills based on time range
  const filteredBills = mockBills.filter(bill => {
    if (timeRange === 'all') return true;
    
    const billDate = new Date(bill.date);
    const today = new Date();
    
    if (timeRange === 'today') {
      return billDate.toDateString() === today.toDateString();
    } else if (timeRange === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(today.getDate() - 7);
      return billDate >= weekAgo;
    } else if (timeRange === 'month') {
      const monthAgo = new Date();
      monthAgo.setMonth(today.getMonth() - 1);
      return billDate >= monthAgo;
    } else if (timeRange === 'year') {
      const yearAgo = new Date();
      yearAgo.setFullYear(today.getFullYear() - 1);
      return billDate >= yearAgo;
    }
    
    return true;
  });

  // Calculate total revenue
  const totalRevenue = filteredBills.reduce((sum, bill) => sum + bill.totalAmount, 0);
  const avgOrderValue = filteredBills.length > 0 ? totalRevenue / filteredBills.length : 0;
  
  // Calculate total items sold
  const totalItems = filteredBills.reduce(
    (sum, bill) => sum + bill.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0
  );

  // Calculate vendor-wise revenue
  const vendorRevenue = filteredBills.reduce((acc, bill) => {
    if (!acc[bill.vendorId]) {
      acc[bill.vendorId] = {
        name: getVendorName(bill.vendorId),
        total: 0,
        orders: 0,
        items: 0
      };
    }
    acc[bill.vendorId].total += bill.totalAmount;
    acc[bill.vendorId].orders += 1;
    acc[bill.vendorId].items += bill.items.reduce((sum, item) => sum + item.quantity, 0);
    return acc;
  }, {} as Record<string, { name: string; total: number; orders: number; items: number }>);

  // Calculate product-wise revenue
  const productRevenue = filteredBills.flatMap(bill => 
    bill.items.map(item => ({
      productId: item.productId,
      name: item.product.name,
      quantity: item.quantity,
      revenue: item.total,
      vendorId: bill.vendorId,
      vendorName: getVendorName(bill.vendorId)
    }))
  ).reduce((acc, item) => {
    const key = `${item.productId}-${item.vendorId}`;
    if (!acc[key]) {
      acc[key] = {
        name: item.name,
        vendor: item.vendorName,
        quantity: 0,
        revenue: 0
      };
    }
    acc[key].quantity += item.quantity;
    acc[key].revenue += item.revenue;
    return acc;
  }, {} as Record<string, { name: string; vendor: string; quantity: number; revenue: number }>);

  // Sort vendors by revenue
  const sortedVendors = Object.entries(vendorRevenue)
    .sort(([, a], [, b]) => b.total - a.total);

  // Sort products by revenue
  const sortedProducts = Object.entries(productRevenue)
    .sort(([, a], [, b]) => b.revenue - a.revenue);

  return (
    <DashboardLayout title="Revenue Reports">
      <div className="space-y-6">
        {/* Time Range Selector */}
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Revenue Analytics</h2>
          <div className="flex items-center space-x-2">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select time range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">Last 7 days</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Revenue"
            value={formatPrice(totalRevenue)}
            icon={<DollarSign className="h-6 w-6" />}
            trend={{ value: 15, isPositive: true }}
          />
          <StatsCard
            title="Total Orders"
            value={filteredBills.length.toString()}
            icon={<BarChart3 className="h-6 w-6" />}
          />
          <StatsCard
            title="Avg Order Value"
            value={formatPrice(avgOrderValue)}
            icon={<TrendingUp className="h-6 w-6" />}
          />
          <StatsCard
            title="Items Sold"
            value={totalItems.toString()}
            icon={<Package className="h-6 w-6" />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Vendor Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Vendor Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor</TableHead>
                    <TableHead className="text-right">Orders</TableHead>
                    <TableHead className="text-right">Items Sold</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedVendors.map(([vendorId, data]) => (
                    <TableRow key={vendorId}>
                      <TableCell className="font-medium">{data.name}</TableCell>
                      <TableCell className="text-right">{data.orders}</TableCell>
                      <TableCell className="text-right">{data.items}</TableCell>
                      <TableCell className="text-right font-medium">{formatPrice(data.total)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Package className="h-5 w-5 mr-2" />
                Top Products by Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Vendor</TableHead>
                    <TableHead className="text-right">Qty Sold</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedProducts.slice(0, 5).map(([key, data]) => (
                    <TableRow key={key}>
                      <TableCell className="font-medium">{data.name}</TableCell>
                      <TableCell>{data.vendor}</TableCell>
                      <TableCell className="text-right">{data.quantity}</TableCell>
                      <TableCell className="text-right font-medium">{formatPrice(data.revenue)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Detailed Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Payment</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBills.map((bill) => (
                  <TableRow key={bill.id}>
                    <TableCell className="font-medium">
                      {new Date(bill.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>{getVendorName(bill.vendorId)}</TableCell>
                    <TableCell>
                      {bill.items.map(item => `${item.quantity}x ${item.product.name}`).join(', ')}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatPrice(bill.totalAmount)}
                    </TableCell>
                    <TableCell className="capitalize">{bill.paymentMode}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              {filteredBills.length === 0 && (
                <TableCaption>No transactions found for the selected time period.</TableCaption>
              )}
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
