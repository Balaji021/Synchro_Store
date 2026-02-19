import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Search, 
  Calendar, 
  DollarSign, 
  Eye, 
  Download, 
  Trash2,
  Filter
} from 'lucide-react';
import { Bill, BillItem } from '@/types';
import { getBills, deleteBill } from '@/services/database';
import { toast } from 'sonner';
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

// Format date
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export default function ManageBills() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);

  // Load bills from database
  useEffect(() => {
    const loadBills = async () => {
      try {
        setLoading(true);
        const vendorId = '1'; // Hardcoded for now, should come from auth context
        const billsData = await getBills(vendorId);
        setBills(billsData);
      } catch (error) {
        console.error('Error loading bills:', error);
        toast.error('Failed to load bills');
      } finally {
        setLoading(false);
      }
    };

    loadBills();
  }, []);

  // Filter bills based on search query
  const filteredBills = bills.filter(bill => 
    bill.billNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    bill.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    bill.customerPhone?.includes(searchQuery)
  );

  const handleViewBill = (bill: Bill) => {
    setSelectedBill(bill);
    setIsDetailDialogOpen(true);
  };

  const handleDeleteBill = async (billId: string) => {
    if (!confirm('Are you sure you want to delete this bill?')) {
      return;
    }

    try {
      await deleteBill(billId);
      setBills(prev => prev.filter(bill => bill.id !== billId));
      toast.success('Bill deleted successfully');
    } catch (error) {
      console.error('Error deleting bill:', error);
      toast.error('Failed to delete bill');
    }
  };

  const handlePrintBill = (bill: Bill) => {
    // Create a printable version of the bill
    const printContent = `
      <div style="padding: 20px; font-family: Arial, sans-serif;">
        <h2 style="text-align: center; margin-bottom: 20px;">Bill Receipt</h2>
        <div style="margin-bottom: 20px;">
          <p><strong>Bill Number:</strong> ${bill.billNumber}</p>
          <p><strong>Date:</strong> ${formatDate(bill.createdAt)}</p>
          <p><strong>Payment Mode:</strong> ${bill.paymentMode}</p>
          ${bill.customerName ? `<p><strong>Customer:</strong> ${bill.customerName}</p>` : ''}
          ${bill.customerPhone ? `<p><strong>Phone:</strong> ${bill.customerPhone}</p>` : ''}
        </div>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="border-bottom: 1px solid #ddd;">
              <th style="text-align: left; padding: 8px;">Product</th>
              <th style="text-align: center; padding: 8px;">Qty</th>
              <th style="text-align: right; padding: 8px;">Price</th>
              <th style="text-align: right; padding: 8px;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${bill.items.map(item => `
              <tr style="border-bottom: 1px solid #eee;">
                <td style="padding: 8px;">${item.productName}</td>
                <td style="text-align: center; padding: 8px;">${item.quantity}</td>
                <td style="text-align: right; padding: 8px;">${formatPrice(item.productPrice)}</td>
                <td style="text-align: right; padding: 8px;">${formatPrice(item.totalPrice)}</td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr style="border-top: 2px solid #ddd;">
              <td colspan="3" style="text-align: right; padding: 8px;"><strong>Total:</strong></td>
              <td style="text-align: right; padding: 8px; font-weight: bold;">${formatPrice(bill.totalAmount)}</td>
            </tr>
          </tfoot>
        </table>
        ${bill.notes ? `<div style="margin-top: 20px;"><p><strong>Notes:</strong> ${bill.notes}</p></div>` : ''}
      </div>
    `;

    const printWindow = window.open('', '', 'width=800,height=600');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Manage Bills">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Manage Bills">
      <div className="space-y-6">
        {/* Search and Filter */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Search Bills
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search by bill number, customer name, or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button variant="outline" className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filter
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Bills Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Generated Bills ({filteredBills.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredBills.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {searchQuery ? 'No bills found matching your search.' : 'No bills generated yet.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bill Number</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Total Amount</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBills.map((bill) => (
                      <TableRow key={bill.id}>
                        <TableCell className="font-medium">{bill.billNumber}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            {formatDate(bill.createdAt)}
                          </div>
                        </TableCell>
                        <TableCell>
                          {bill.customerName || '-'}
                          {bill.customerPhone && (
                            <div className="text-sm text-muted-foreground">{bill.customerPhone}</div>
                          )}
                        </TableCell>
                        <TableCell>{bill.items.length} items</TableCell>
                        <TableCell className="font-medium">{formatPrice(bill.totalAmount)}</TableCell>
                        <TableCell>
                          <Badge variant={bill.paymentMode === 'cash' ? 'default' : 'secondary'}>
                            {bill.paymentMode}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={bill.status === 'completed' ? 'default' : 
                                     bill.status === 'pending' ? 'secondary' : 'destructive'}
                          >
                            {bill.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewBill(bill)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handlePrintBill(bill)}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteBill(bill.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Bill Detail Dialog */}
        <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Bill Details</DialogTitle>
            </DialogHeader>
            {selectedBill && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Bill Number</p>
                    <p className="font-medium">{selectedBill.billNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="font-medium">{formatDate(selectedBill.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Payment Mode</p>
                    <Badge variant={selectedBill.paymentMode === 'cash' ? 'default' : 'secondary'}>
                      {selectedBill.paymentMode}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge 
                      variant={selectedBill.status === 'completed' ? 'default' : 
                               selectedBill.status === 'pending' ? 'secondary' : 'destructive'}
                    >
                      {selectedBill.status}
                    </Badge>
                  </div>
                </div>

                {selectedBill.customerName && (
                  <div>
                    <p className="text-sm text-muted-foreground">Customer</p>
                    <p className="font-medium">{selectedBill.customerName}</p>
                    {selectedBill.customerPhone && (
                      <p className="text-sm text-muted-foreground">{selectedBill.customerPhone}</p>
                    )}
                  </div>
                )}

                <div>
                  <h4 className="font-medium mb-3">Items</h4>
                  <div className="space-y-2">
                    {selectedBill.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-3 border rounded">
                        <div>
                          <p className="font-medium">{item.productName}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatPrice(item.productPrice)} × {item.quantity}
                          </p>
                        </div>
                        <p className="font-medium">{formatPrice(item.totalPrice)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold">Total Amount</span>
                    <span className="text-xl font-bold">{formatPrice(selectedBill.totalAmount)}</span>
                  </div>
                </div>

                {selectedBill.notes && (
                  <div>
                    <p className="text-sm text-muted-foreground">Notes</p>
                    <p className="font-medium">{selectedBill.notes}</p>
                  </div>
                )}

                <div className="flex gap-2 pt-4">
                  <Button onClick={() => handlePrintBill(selectedBill)} className="flex-1">
                    <Download className="h-4 w-4 mr-2" />
                    Print Bill
                  </Button>
                  <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)}>
                    Close
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
