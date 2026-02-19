import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PastBills } from '@/components/vendor/PastBills';
import { mockBills } from '@/data/mockData';

export default function AdminBills() {
  return (
    <DashboardLayout title="All Bills">
      <PastBills bills={mockBills} />
    </DashboardLayout>
  );
}
