import { useState } from 'react';
import { Vendor } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Edit, Trash2, Plus, UserPlus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface VendorTableProps {
  vendors: Vendor[];
  onAdd?: (vendor: Omit<Vendor, 'id' | 'createdAt'>) => void;
  onToggleActive?: (id: string, isActive: boolean) => void;
  onDelete?: (id: string) => void;
  onEdit?: (vendor: Vendor) => void;
}

export function VendorTable({ vendors, onAdd, onToggleActive, onDelete, onEdit }: VendorTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [newVendor, setNewVendor] = useState({
    name: '',
    email: '',
    phone: '',
  });

  const filteredVendors = vendors.filter(
    (vendor) =>
      vendor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vendor.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddVendor = () => {
    if (!newVendor.name || !newVendor.email) {
      toast.error('Please fill in required fields');
      return;
    }

    onAdd?.({
      name: newVendor.name,
      email: newVendor.email,
      phone: newVendor.phone,
      isActive: true,
    });

    setNewVendor({ name: '', email: '', phone: '' });
    setIsAddDialogOpen(false);
    toast.success('Vendor added successfully');
  };

  const handleEditVendor = () => {
    if (!editingVendor || !editingVendor.name || !editingVendor.email) {
      toast.error('Please fill in required fields');
      return;
    }
    onEdit?.(editingVendor);
    setEditingVendor(null);
    setIsEditDialogOpen(false);
    toast.success('Vendor updated successfully');
  };

  const openEditDialog = (vendor: Vendor) => {
    setEditingVendor(vendor);
    setIsEditDialogOpen(true);
  };

  return (
    <div className="bg-card rounded-lg border border-border">
      <div className="p-6 border-b border-border flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Vendors</h2>
          <p className="text-sm text-muted-foreground">
            Manage vendor accounts
          </p>
        </div>
        <div className="flex gap-3">
          <Input
            placeholder="Search vendors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-64"
          />
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="h-4 w-4 mr-2" />
                Add Vendor
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Vendor</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label>Name *</Label>
                  <Input
                    value={newVendor.name}
                    onChange={(e) =>
                      setNewVendor({ ...newVendor, name: e.target.value })
                    }
                    placeholder="Vendor name"
                  />
                </div>
                <div>
                  <Label>Email *</Label>
                  <Input
                    type="email"
                    value={newVendor.email}
                    onChange={(e) =>
                      setNewVendor({ ...newVendor, email: e.target.value })
                    }
                    placeholder="vendor@email.com"
                  />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input
                    value={newVendor.phone}
                    onChange={(e) =>
                      setNewVendor({ ...newVendor, phone: e.target.value })
                    }
                    placeholder="+1 234 567 8900"
                  />
                </div>
                <Button onClick={handleAddVendor} className="w-full">
                  Add Vendor
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Active</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredVendors.map((vendor) => (
            <TableRow key={vendor.id}>
              <TableCell className="font-medium">{vendor.name}</TableCell>
              <TableCell>{vendor.email}</TableCell>
              <TableCell>{vendor.phone}</TableCell>
              <TableCell>
                <Badge variant={vendor.isActive ? 'default' : 'secondary'}>
                  {vendor.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </TableCell>
              <TableCell>
                <Switch
                  checked={vendor.isActive}
                  onCheckedChange={(checked) =>
                    onToggleActive?.(vendor.id, checked)
                  }
                />
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => openEditDialog(vendor)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    onClick={() => onDelete?.(vendor.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {filteredVendors.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No vendors found
        </div>
      )}

      {/* Edit Vendor Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Vendor</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Name *</Label>
              <Input
                value={editingVendor?.name || ''}
                onChange={(e) =>
                  setEditingVendor(prev => prev ? { ...prev, name: e.target.value } : null)
                }
                placeholder="Vendor name"
              />
            </div>
            <div>
              <Label>Email *</Label>
              <Input
                type="email"
                value={editingVendor?.email || ''}
                onChange={(e) =>
                  setEditingVendor(prev => prev ? { ...prev, email: e.target.value } : null)
                }
                placeholder="vendor@email.com"
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                value={editingVendor?.phone || ''}
                onChange={(e) =>
                  setEditingVendor(prev => prev ? { ...prev, phone: e.target.value } : null)
                }
                placeholder="+1 234 567 8900"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleEditVendor} className="flex-1">
                Update Vendor
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsEditDialogOpen(false);
                  setEditingVendor(null);
                }}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
