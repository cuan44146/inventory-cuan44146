import { CartItem as CartItemType } from '@/types/pos';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Minus, Plus, X, Package } from 'lucide-react';
import { useState } from 'react';

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onUpdateReceiptNumber?: (productId: string, receiptNumber: string) => void;
  onRemove: (productId: string) => void;
  isProfitVisible?: boolean;
}

export function CartItem({ item, onUpdateQuantity, onUpdateReceiptNumber, onRemove, isProfitVisible = true }: CartItemProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [localReceiptNumber, setLocalReceiptNumber] = useState(item.receiptNumber || '');
  const [isEditingReceipt, setIsEditingReceipt] = useState(false);
  
  const profit = (item.price - item.costPrice) * item.quantity;
  const profitMargin = ((item.price - item.costPrice) / item.price) * 100;
  const totalPrice = item.price * item.quantity;
  
  const getProfitColor = () => {
    if (profitMargin >= 30) return 'text-[#00d084]';
    if (profitMargin >= 15) return 'text-[#ff9500]';
    return 'text-red-500';
  };

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity > 0) {
      setIsAnimating(true);
      onUpdateQuantity(item.productId, newQuantity);
      setTimeout(() => setIsAnimating(false), 300);
    }
  };

  const handleReceiptNumberSave = () => {
    if (onUpdateReceiptNumber) {
      onUpdateReceiptNumber(item.productId, localReceiptNumber);
      setIsEditingReceipt(false);
    }
  };

  return (
    <div className="animate-slide-in-right bg-white border border-[#2a2f3d]/10 rounded-lg p-4 space-y-3 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h4 className="font-space font-semibold text-sm text-[#1a1d29] truncate">
            {item.name}
          </h4>
          <p className="font-mono text-xs text-[#1a1d29]/60 mt-0.5">
            Rp {item.price.toLocaleString('id-ID')} × {item.quantity}
          </p>
          
          {/* Receipt Number Display/Edit */}
          {onUpdateReceiptNumber && (
            <div className="mt-2">
              {isEditingReceipt ? (
                <div className="flex gap-1">
                  <Input
                    value={localReceiptNumber}
                    onChange={(e) => setLocalReceiptNumber(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleReceiptNumberSave()}
                    placeholder="Receipt number..."
                    className="h-7 text-xs font-mono bg-white border-[#0066ff]/30"
                  />
                  <Button
                    size="sm"
                    onClick={handleReceiptNumberSave}
                    className="h-7 px-2 text-xs bg-[#0066ff] hover:bg-[#0052cc]"
                  >
                    Save
                  </Button>
                </div>
              ) : (
                <button
                  onClick={() => setIsEditingReceipt(true)}
                  className="flex items-center gap-1 text-xs font-mono text-[#0066ff] hover:text-[#0052cc] hover:underline"
                >
                  <Package className="h-3 w-3" />
                  {item.receiptNumber ? `Resi: ${item.receiptNumber}` : 'Add receipt number'}
                </button>
              )}
            </div>
          )}
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 text-[#1a1d29]/40 hover:text-red-500 hover:bg-red-500/10 shrink-0"
          onClick={() => onRemove(item.productId)}
        >
          <X className="h-3 w-3" />
        </Button>
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 border-[#0066ff]/30 hover:bg-[#0066ff]/10"
            onClick={() => handleQuantityChange(item.quantity - 1)}
          >
            <Minus className="h-3 w-3" />
          </Button>
          
          <span className={`font-mono font-bold text-lg w-8 text-center ${isAnimating ? 'animate-odometer' : ''}`}>
            {item.quantity}
          </span>
          
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 border-[#0066ff]/30 hover:bg-[#0066ff]/10"
            onClick={() => handleQuantityChange(item.quantity + 1)}
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
        
        <div className="text-right">
          <p className="font-mono font-bold text-base text-[#1a1d29]">
            Rp {totalPrice.toLocaleString('id-ID')}
          </p>
          {isProfitVisible && (
            <p className={`font-mono text-xs font-semibold ${getProfitColor()}`}>
              +Rp {profit.toLocaleString('id-ID')} ({profitMargin.toFixed(1)}%)
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
