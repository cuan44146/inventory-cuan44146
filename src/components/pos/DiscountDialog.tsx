import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Percent, DollarSign } from 'lucide-react';

interface DiscountDialogProps {
  open: boolean;
  onClose: () => void;
  onApply: (discountAmount: number) => void;
  subtotal: number;
}

export function DiscountDialog({ open, onClose, onApply, subtotal }: DiscountDialogProps) {
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState('');

  const calculatedDiscount = () => {
    const value = parseFloat(discountValue) || 0;
    if (discountType === 'percentage') {
      return (subtotal * value) / 100;
    }
    return value;
  };

  const finalAmount = subtotal - calculatedDiscount();
  const isValid = discountValue && finalAmount >= 0;

  const handleApply = () => {
    if (isValid) {
      onApply(calculatedDiscount());
      setDiscountValue('');
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-space font-bold text-xl text-[#1a1d29] flex items-center gap-2">
            <Percent className="h-5 w-5 text-[#0066ff]" />
            Apply Discount
          </DialogTitle>
          <DialogDescription className="font-space text-sm text-[#1a1d29]/60">
            Original amount: Rp {subtotal.toLocaleString('id-ID')}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-2">
          <RadioGroup value={discountType} onValueChange={(v) => setDiscountType(v as any)}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="percentage" id="percentage" />
              <Label htmlFor="percentage" className="font-space flex items-center gap-1">
                <Percent className="h-4 w-4" />
                Percentage
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="fixed" id="fixed" />
              <Label htmlFor="fixed" className="font-space flex items-center gap-1">
                <DollarSign className="h-4 w-4" />
                Fixed Amount
              </Label>
            </div>
          </RadioGroup>

          <div className="space-y-2">
            <Label htmlFor="discount" className="font-space font-semibold text-sm">
              {discountType === 'percentage' ? 'Discount Percentage' : 'Discount Amount (Rp)'}
            </Label>
            <Input
              id="discount"
              type="number"
              placeholder={discountType === 'percentage' ? '10' : '5000'}
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="font-mono text-lg"
              autoFocus
            />
          </div>

          {discountValue && (
            <div className="bg-[#f8f9fa] rounded-lg p-4 border border-[#2a2f3d]/10 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-space text-[#1a1d29]/70">Discount</span>
                <span className="font-mono font-semibold text-[#ff9500]">
                  -Rp {calculatedDiscount().toLocaleString('id-ID')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-space font-semibold text-[#1a1d29]">Final Amount</span>
                <span className="font-mono font-bold text-lg text-[#0066ff]">
                  Rp {finalAmount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 font-space font-semibold"
            >
              Cancel
            </Button>
            <Button
              onClick={handleApply}
              disabled={!isValid}
              className="flex-1 bg-[#0066ff] hover:bg-[#0052cc] text-white font-space font-bold disabled:opacity-50"
            >
              Apply Discount
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
