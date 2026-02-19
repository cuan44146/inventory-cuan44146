import { Transaction } from '@/types/pos';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { History, Receipt } from 'lucide-react';
import { format } from 'date-fns';

interface TransactionHistoryProps {
  open: boolean;
  onClose: () => void;
  transactions: Transaction[];
}

export function TransactionHistory({ open, onClose, transactions }: TransactionHistoryProps) {
  const getProfitColor = (margin: number) => {
    if (margin >= 30) return 'text-[#00d084] bg-[#00d084]/10';
    if (margin >= 15) return 'text-[#ff9500] bg-[#ff9500]/10';
    return 'text-red-500 bg-red-500/10';
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="bottom" className="h-[80vh]">
        <SheetHeader>
          <SheetTitle className="font-space font-bold text-2xl text-[#1a1d29] flex items-center gap-2">
            <History className="h-6 w-6 text-[#0066ff]" />
            Transaction History
          </SheetTitle>
        </SheetHeader>
        
        <ScrollArea className="h-[calc(100%-4rem)] mt-6">
          {transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-12">
              <div className="w-16 h-16 rounded-full bg-[#0066ff]/10 flex items-center justify-center mb-4">
                <History className="h-8 w-8 text-[#0066ff]/40" />
              </div>
              <p className="font-space text-sm text-[#1a1d29]/40 text-center">
                No transactions yet
              </p>
            </div>
          ) : (
            <div className="space-y-4 pb-4">
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="bg-white border border-[#2a2f3d]/10 rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-space font-semibold text-sm text-[#1a1d29]">
                        Transaction #{transaction.id}
                      </p>
                      <p className="font-mono text-xs text-[#1a1d29]/60 mt-0.5">
                        {format(new Date(transaction.timestamp), 'dd MMM yyyy, HH:mm')}
                      </p>
                    </div>
                    <Badge
                      className={`${getProfitColor(transaction.profitMargin)} font-mono font-bold`}
                    >
                      +{transaction.profitMargin.toFixed(1)}%
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    {transaction.items.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between text-sm"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-space text-[#1a1d29] truncate">
                            {item.name}
                          </p>
                          {item.receiptNumber && (
                            <p className="font-mono text-xs text-[#0066ff] flex items-center gap-1">
                              <Receipt className="h-3 w-3" />
                              {item.receiptNumber}
                            </p>
                          )}
                        </div>
                        <p className="font-mono text-[#1a1d29]/60 ml-2">
                          {item.quantity}x
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-[#2a2f3d]/10 space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-space text-[#1a1d29]/70">Subtotal</span>
                      <span className="font-mono font-semibold text-[#1a1d29]">
                        Rp {transaction.subtotal.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-space text-[#1a1d29]/70">Profit</span>
                      <span className="font-mono font-bold text-[#00d084]">
                        +Rp {transaction.profit.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-space text-[#1a1d29]/70">Cash Received</span>
                      <span className="font-mono text-[#1a1d29]/60">
                        Rp {transaction.cashReceived.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-space text-[#1a1d29]/70">Change</span>
                      <span className="font-mono text-[#1a1d29]/60">
                        Rp {transaction.change.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
