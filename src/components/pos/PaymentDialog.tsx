import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DollarSign } from 'lucide-react';

interface PaymentDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (cashReceived: number) => void;
  subtotal: number;
}

export function PaymentDialog({ open, onClose, onConfirm, subtotal }: PaymentDialogProps) {
  const [cashReceived, setCashReceived] = useState('');
  const [showChange, setShowChange] = useState(false);
  
  const cashAmount = parseFloat(cashReceived) || 0;
  const change = cashAmount - subtotal;
  const isValidPayment = cashAmount >= subtotal;

  useEffect(() => {
    if (open) {
      setCashReceived('');
      setShowChange(false);
    }
  }, [open]);

  useEffect(() => {
    if (cashAmount > 0) {
      setShowChange(true);
    }
  }, [cashAmount]);

  const handleQuickAmount = (amount: number) => {
    setCashReceived(amount.toString());
  };

  const handleConfirm = () => {
    if (isValidPayment) {
      onConfirm(cashAmount);
    }
  };

  const quickAmounts = [50000, 100000, 200000, 500000];
  const suggestedAmount = Math.ceil(subtotal / 10000) * 10000;
  if (suggestedAmount > subtotal && !quickAmounts.includes(suggestedAmount)) {
    quickAmounts.unshift(suggestedAmount);
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-space font-bold text-2xl text-[#1a1d29] flex items-center gap-2">
            <DollarSign className="h-6 w-6 text-[#0066ff]" />
            Payment
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Total Amount */}
          <div className="bg-[#f8f9fa] rounded-lg p-4 border border-[#2a2f3d]/10">
            <p className="font-space text-sm text-[#1a1d29]/70 mb-1">Total Amount</p>
            <p className="font-mono font-bold text-3xl text-[#0066ff]">
              Rp {subtotal.toLocaleString('id-ID')}
            </p>
          </div>

          {/* Cash Input */}
          <div className="space-y-2">
            <Label htmlFor="cash" className="font-space font-semibold text-sm">
              Cash Received
            </Label>
            <Input
              id="cash"
              type="number"
              placeholder="0"
              value={cashReceived}
              onChange={(e) => setCashReceived(e.target.value)}
              className="font-mono text-xl h-14 text-right"
              autoFocus
            />
          </div>

          {/* Quick Amount Buttons */}
          <div className="grid grid-cols-2 gap-2">
            {quickAmounts.slice(0, 4).map((amount) => (
              <Button
                key={amount}
                variant="outline"
                onClick={() => handleQuickAmount(amount)}
                className="font-mono h-12 hover:bg-[#0066ff]/10 hover:border-[#0066ff]"
              >
                Rp {(amount / 1000).toFixed(0)}k
              </Button>
            ))}
          </div>

          {/* Change Display */}
          {showChange && (
            <div className={`rounded-lg p-4 border transition-all ${
              isValidPayment 
                ? 'bg-[#00d084]/10 border-[#00d084]/30' 
                : 'bg-red-500/10 border-red-500/30'
            }`}>
              <p className="font-space text-sm mb-1">
                {isValidPayment ? 'Change' : 'Insufficient Amount'}
              </p>
              <p className={`font-mono font-bold text-2xl ${
                isValidPayment ? 'text-[#00d084]' : 'text-red-500'
              }`}>
                {isValidPayment 
                  ? `Rp ${change.toLocaleString('id-ID')}` 
                  : `Rp ${Math.abs(change).toLocaleString('id-ID')} short`
                }
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 h-12 font-space font-semibold"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={!isValidPayment}
              className="flex-1 h-12 bg-[#0066ff] hover:bg-[#0052cc] text-white font-space font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirm Payment
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
