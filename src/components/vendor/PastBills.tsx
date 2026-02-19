import { Bill } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, Printer } from 'lucide-react';
import { format } from 'date-fns';

interface PastBillsProps {
  bills: Bill[];
}

export function PastBills({ bills }: PastBillsProps) {
  const getPaymentBadgeVariant = (mode: string) => {
    switch (mode) {
      case 'cash':
        return 'default';
      case 'card':
        return 'secondary';
      case 'upi':
        return 'outline';
      default:
        return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Past Bills</h1>
        <p className="text-muted-foreground">View and manage your billing history</p>
      </div>

      <div className="bg-card rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Bill Number</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bills.map((bill) => (
              <TableRow key={bill.id}>
                <TableCell className="font-mono text-sm">
                  {bill.billNumber}
                </TableCell>
                <TableCell>
                  {format(new Date(bill.date), 'MMM dd, yyyy HH:mm')}
                </TableCell>
                <TableCell>{bill.items.length} items</TableCell>
                <TableCell className="font-medium">
                  ${bill.totalAmount.toFixed(2)}
                </TableCell>
                <TableCell>
                  <Badge variant={getPaymentBadgeVariant(bill.paymentMode)}>
                    {bill.paymentMode.toUpperCase()}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Printer className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {bills.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No bills found
          </div>
        )}
      </div>
    </div>
  );
}
