import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Product } from '@/types/pos';
import { Receipt } from 'lucide-react';

interface ReceiptDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (receiptNumber: string) => void;
  product: Product | null;
}

export function ReceiptDialog({ open, onClose, onConfirm, product }: ReceiptDialogProps) {
  const [receiptNumber, setReceiptNumber] = useState('');

  const handleConfirm = () => {
    onConfirm(receiptNumber.trim());
    setReceiptNumber('');
  };

  const handleSkip = () => {
    onConfirm('');
    setReceiptNumber('');
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-space font-bold text-xl text-[#1a1d29] flex items-center gap-2">
            <Receipt className="h-5 w-5 text-[#0066ff]" />
            Receipt Number (Optional)
          </DialogTitle>
          <DialogDescription className="font-space text-sm text-[#1a1d29]/60">
            Add receipt number for incoming stock tracking
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-2">
          {product && (
            <div className="bg-[#f8f9fa] rounded-lg p-3 border border-[#2a2f3d]/10">
              <p className="font-space font-semibold text-sm text-[#1a1d29]">
                {product.name}
              </p>
              <p className="font-mono text-xs text-[#1a1d29]/60 mt-1">
                Rp {product.price.toLocaleString('id-ID')}
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="receipt" className="font-space font-semibold text-sm">
              Nomor Resi
            </Label>
            <Input
              id="receipt"
              type="text"
              placeholder="e.g., RSI-2024-001"
              value={receiptNumber}
              onChange={(e) => setReceiptNumber(e.target.value)}
              className="font-mono"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter' && receiptNumber.trim()) {
                  handleConfirm();
                }
              }}
            />
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handleSkip}
              className="flex-1 font-space font-semibold"
            >
              Skip
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={!receiptNumber.trim()}
              className="flex-1 bg-[#0066ff] hover:bg-[#0052cc] text-white font-space font-bold disabled:opacity-50"
            >
              Add to Cart
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
