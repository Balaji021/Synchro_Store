import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PastBills } from '@/components/vendor/PastBills';
import { mockBills } from '@/data/mockData';

export default function VendorBills() {
  return (
    <DashboardLayout title="">
      <PastBills bills={mockBills} />
    </DashboardLayout>
  );
}
