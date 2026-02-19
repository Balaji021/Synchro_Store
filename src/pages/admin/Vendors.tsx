import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { VendorTable } from '@/components/admin/VendorTable';
import { mockVendors } from '@/data/mockData';
import { Vendor } from '@/types';

export default function AdminVendors() {
  const [vendors, setVendors] = useState<Vendor[]>(mockVendors);

  // Load vendors from localStorage on mount
  useEffect(() => {
    const savedVendors = localStorage.getItem('vendorData');
    if (savedVendors) {
      try {
        const data = JSON.parse(savedVendors);
        if (data.vendors) {
          setVendors(data.vendors);
        }
      } catch (error) {
        console.error('Error parsing saved vendor data', error);
      }
    }
  }, []);

  const handleAdd = (newVendor: Omit<Vendor, 'id' | 'createdAt'>) => {
    const vendor: Vendor = {
      ...newVendor,
      id: `vendor-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updatedVendors = [...vendors, vendor];
    setVendors(updatedVendors);
    
    // Save to localStorage
    localStorage.setItem('vendorData', JSON.stringify({ vendors: updatedVendors }));
    
    // Trigger storage event for cross-tab sync
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'vendorData',
      newValue: JSON.stringify({ vendors: updatedVendors })
    }));
  };

  const handleToggleActive = (id: string, isActive: boolean) => {
    const updatedVendors = vendors.map((v) => (v.id === id ? { ...v, isActive } : v));
    setVendors(updatedVendors);
    
    // Save to localStorage
    localStorage.setItem('vendorData', JSON.stringify({ vendors: updatedVendors }));
    
    // Trigger storage event for cross-tab sync
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'vendorData',
      newValue: JSON.stringify({ vendors: updatedVendors })
    }));
  };

  const handleEdit = (updatedVendor: Vendor) => {
    const updatedVendors = vendors.map((v) => 
      v.id === updatedVendor.id ? updatedVendor : v
    );
    setVendors(updatedVendors);
    
    // Save to localStorage
    localStorage.setItem('vendorData', JSON.stringify({ vendors: updatedVendors }));
    
    // Trigger storage event for cross-tab sync
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'vendorData',
      newValue: JSON.stringify({ vendors: updatedVendors })
    }));
  };

  const handleDelete = (id: string) => {
    const updatedVendors = vendors.filter((v) => v.id !== id);
    setVendors(updatedVendors);
    
    // Save to localStorage
    localStorage.setItem('vendorData', JSON.stringify({ vendors: updatedVendors }));
    
    // Trigger storage event for cross-tab sync
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'vendorData',
      newValue: JSON.stringify({ vendors: updatedVendors })
    }));
  };

  return (
    <DashboardLayout title="Vendors">
      <VendorTable
        vendors={vendors}
        onAdd={handleAdd}
        onToggleActive={handleToggleActive}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />
    </DashboardLayout>
  );
}
