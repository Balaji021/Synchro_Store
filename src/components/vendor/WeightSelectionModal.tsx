import { useState } from 'react';
import { Product } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WeightSelectionModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  onAddToBill: (weight: number) => void;
}

const PRESET_WEIGHTS = [
  { label: '100g', grams: 100 },
  { label: '250g', grams: 250 },
  { label: '500g', grams: 500 },
  { label: '750g', grams: 750 },
  { label: '1kg', grams: 1000 },
];

export function WeightSelectionModal({ product, isOpen, onClose, onAddToBill }: WeightSelectionModalProps) {
  const [selectedWeight, setSelectedWeight] = useState<number>(500);
  const [customWeight, setCustomWeight] = useState<string>('');

  console.log('WeightSelectionModal render - isOpen:', isOpen, 'product:', product.name);

  if (!isOpen) return null;

  const handlePresetClick = (grams: number) => {
    setSelectedWeight(grams);
    setCustomWeight('');
  };

  const handleCustomWeightChange = (value: string) => {
    setCustomWeight(value);
    setSelectedWeight(0);
  };

  const handleAddToBill = () => {
    const weight = customWeight ? parseInt(customWeight) : selectedWeight;
    if (weight > 0) {
      onAddToBill(weight);
      onClose();
      setSelectedWeight(500);
      setCustomWeight('');
    }
  };

  const calculatePrice = () => {
    const weight = customWeight ? parseInt(customWeight) : selectedWeight;
    const weightInKg = weight / 1000;
    return product.price * weightInKg;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Select Weight</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Product Info */}
        <div className="p-6 border-b">
          <h3 className="text-lg font-medium text-gray-900 mb-2">{product.name}</h3>
          <p className="text-sm text-gray-600">
            Price per kg: {new Intl.NumberFormat('en-IN', {
              style: 'currency',
              currency: 'INR',
              minimumFractionDigits: 2,
            }).format(product.price)} / kg
          </p>
        </div>

        {/* Preset Weights */}
        <div className="p-6">
          <label className="text-sm font-medium text-gray-700 mb-3 block">Quick Select</label>
          <div className="grid grid-cols-3 gap-2 mb-6">
            {PRESET_WEIGHTS.map((preset) => (
              <Button
                key={preset.grams}
                variant={selectedWeight === preset.grams ? "default" : "outline"}
                onClick={() => handlePresetClick(preset.grams)}
                className="h-12"
              >
                {preset.label}
              </Button>
            ))}
          </div>

          {/* Custom Weight Input */}
          <label className="text-sm font-medium text-gray-700 mb-2 block">Custom Weight (grams)</label>
          <Input
            type="number"
            placeholder="Enter weight in grams..."
            value={customWeight}
            onChange={(e) => handleCustomWeightChange(e.target.value)}
            className="mb-4"
          />

          {/* Price Display */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Selected Weight:</span>
              <span className="text-sm font-medium text-gray-900">
                {customWeight ? `${customWeight}g` : `${selectedWeight}g`}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total Price:</span>
              <span className="text-lg font-semibold text-gray-900">
                {new Intl.NumberFormat('en-IN', {
                  style: 'currency',
                  currency: 'INR',
                  minimumFractionDigits: 2,
                }).format(calculatePrice())}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddToBill}
              className="flex-1"
              disabled={!customWeight && selectedWeight === 0}
            >
              Add to Bill
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
