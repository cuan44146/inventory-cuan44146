import { CartItem as CartItemType } from '@/types/pos';
import { CartItem } from './CartItem';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ShoppingCart, Trash2, Percent, Package } from 'lucide-react';
import { useState } from 'react';

interface CartPanelProps {
  items: CartItemType[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onUpdateReceiptNumber: (productId: string, receiptNumber: string) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onCheckout: () => void;
  onApplyDiscount?: () => void;
  subtotal: number;
  discount: number;
  totalProfit: number;
  profitMargin: number;
}

export function CartPanel({
  items,
  onUpdateQuantity,
  onUpdateReceiptNumber,
  onRemoveItem,
  onClearCart,
  onCheckout,
  onApplyDiscount,
  subtotal,
  discount,
  totalProfit,
  profitMargin
}: CartPanelProps) {
  const isEmpty = items.length === 0;
  const finalTotal = subtotal - discount;
  const [receiptNumber, setReceiptNumber] = useState('');
  
  const getProfitColor = () => {
    if (profitMargin >= 30) return 'text-[#00d084]';
    if (profitMargin >= 15) return 'text-[#ff9500]';
    return 'text-red-500';
  };

  const handleApplyReceiptToAll = () => {
    if (receiptNumber.trim()) {
      items.forEach(item => {
        onUpdateReceiptNumber(item.productId, receiptNumber.trim());
      });
      setReceiptNumber('');
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#f8f9fa] border-l border-[#2a2f3d]/20">
      {/* Header */}
      <div className="p-6 border-b border-[#2a2f3d]/10">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-space font-bold text-xl text-[#1a1d29] flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Active Cart
          </h2>
          {!isEmpty && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearCart}
              className="text-red-500 hover:text-red-600 hover:bg-red-500/10"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
        <p className="font-mono text-sm text-[#1a1d29]/60 mb-3">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </p>
        
        {/* Receipt Number Input */}
        {!isEmpty && (
          <div className="space-y-2">
            <label className="font-space text-xs text-[#1a1d29]/70 flex items-center gap-1">
              <Package className="h-3 w-3" />
              Nomor Resi (Receipt Number)
            </label>
            <div className="flex gap-2">
              <Input
                placeholder="Enter receipt number..."
                value={receiptNumber}
                onChange={(e) => setReceiptNumber(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleApplyReceiptToAll()}
                className="flex-1 bg-white border-[#2a2f3d]/20 text-[#1a1d29] placeholder:text-[#1a1d29]/40 font-mono text-sm"
              />
              <Button
                onClick={handleApplyReceiptToAll}
                disabled={!receiptNumber.trim()}
                size="sm"
                className="bg-[#0066ff] hover:bg-[#0052cc] text-white font-space font-semibold"
              >
                Apply to All
              </Button>
            </div>
            <p className="font-mono text-xs text-[#1a1d29]/50">
              Apply receipt number to all items in cart
            </p>
          </div>
        )}
      </div>

      {/* Cart Items */}
      <ScrollArea className="flex-1 px-6">
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center h-full py-12">
            <div className="w-16 h-16 rounded-full bg-[#0066ff]/10 flex items-center justify-center mb-4">
              <ShoppingCart className="h-8 w-8 text-[#0066ff]/40" />
            </div>
            <p className="font-space text-sm text-[#1a1d29]/40 text-center">
              Cart is empty<br />Add products to start
            </p>
          </div>
        ) : (
          <div className="space-y-3 py-4">
            {items.map((item) => (
              <CartItem
                key={item.productId}
                item={item}
                onUpdateQuantity={onUpdateQuantity}
                onUpdateReceiptNumber={onUpdateReceiptNumber}
                onRemove={onRemoveItem}
              />
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Summary */}
      {!isEmpty && (
        <div className="p-6 border-t border-[#2a2f3d]/10 space-y-4 bg-white">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-space text-sm text-[#1a1d29]/70">Subtotal</span>
              <span className="font-mono font-semibold text-base text-[#1a1d29]">
                Rp {subtotal.toLocaleString('id-ID')}
              </span>
            </div>
            
            {discount > 0 && (
              <div className="flex justify-between items-center">
                <span className="font-space text-sm text-[#1a1d29]/70">Discount</span>
                <span className="font-mono font-semibold text-base text-[#ff9500]">
                  -Rp {discount.toLocaleString('id-ID')}
                </span>
              </div>
            )}
            
            {discount > 0 && (
              <div className="flex justify-between items-center pt-2 border-t border-[#2a2f3d]/10">
                <span className="font-space font-semibold text-[#1a1d29]">Total</span>
                <span className="font-mono font-bold text-lg text-[#0066ff]">
                  Rp {finalTotal.toLocaleString('id-ID')}
                </span>
              </div>
            )}
            
            <div className="flex justify-between items-center">
              <span className="font-space text-sm text-[#1a1d29]/70">Profit</span>
              <span className={`font-mono font-bold text-base ${getProfitColor()}`}>
                +Rp {totalProfit.toLocaleString('id-ID')} ({profitMargin.toFixed(1)}%)
              </span>
            </div>
          </div>
          
          <div className="flex gap-2">
            {onApplyDiscount && (
              <Button
                onClick={onApplyDiscount}
                variant="outline"
                className="flex-1 font-space font-semibold border-[#ff9500]/30 text-[#ff9500] hover:bg-[#ff9500]/10"
              >
                <Percent className="h-4 w-4 mr-1" />
                Discount
              </Button>
            )}
          </div>
          
          <Button
            onClick={onCheckout}
            className="w-full bg-[#0066ff] hover:bg-[#0052cc] text-white font-space font-bold text-base py-6 shadow-lg"
          >
            Proceed to Payment
          </Button>
        </div>
      )}
    </div>
  );
}
