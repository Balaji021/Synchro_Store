import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DashboardOverview } from '@/components/admin/DashboardOverview';

export default function AdminDashboard() {
  return (
    <DashboardLayout title="Dashboard">
      <DashboardOverview />
    </DashboardLayout>
  );
}
