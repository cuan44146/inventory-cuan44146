import { useState, useMemo } from 'react';
import { Product, Transaction } from '@/types/pos';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Package,
  DollarSign,
  TrendingUp,
  ShoppingCart,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Pencil,
  Trash2,
  Globe,
  Calendar,
} from 'lucide-react';
import { format, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import { exportToExcel, ExcelData } from '@/lib/excel';
import { toast } from 'sonner';

interface DashboardMetricsProps {
  open: boolean;
  onClose: () => void;
  products: Product[];
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
  onEditTransaction: (transaction: Transaction) => void;
}

type TabType = 'inventory' | 'transactions';
type SortField = 'receiptNo' | 'date' | 'totalCost' | 'profit';
type SortOrder = 'asc' | 'desc';

export function DashboardMetrics({
  open,
  onClose,
  products,
  transactions,
  onDeleteTransaction,
  onEditTransaction,
}: DashboardMetricsProps) {
  const [activeTab, setActiveTab] = useState<TabType>('transactions');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Calculate metrics
  const totalStockValue = useMemo(() => {
    return products.reduce((sum, p) => sum + p.price * p.stock, 0);
  }, [products]);

  const todayTransactions = useMemo(() => {
    const today = new Date();
    const start = startOfDay(today);
    const end = endOfDay(today);
    return transactions.filter((t) =>
      isWithinInterval(new Date(t.timestamp), { start, end })
    );
  }, [transactions]);

  const dailyCashFlow = useMemo(() => {
    return todayTransactions.reduce((sum, t) => sum + t.subtotal, 0);
  }, [todayTransactions]);

  const dailyProfit = useMemo(() => {
    return todayTransactions.reduce((sum, t) => sum + t.profit, 0);
  }, [todayTransactions]);

  const totalTransactionsToday = todayTransactions.length;

  // Date range filtered transactions
  const dateFilteredTransactions = useMemo(() => {
    if (!dateFrom && !dateTo) return transactions;
    return transactions.filter((t) => {
      const tDate = new Date(t.timestamp);
      if (dateFrom && dateTo) {
        return isWithinInterval(tDate, {
          start: startOfDay(new Date(dateFrom)),
          end: endOfDay(new Date(dateTo)),
        });
      }
      if (dateFrom) return tDate >= startOfDay(new Date(dateFrom));
      if (dateTo) return tDate <= endOfDay(new Date(dateTo));
      return true;
    });
  }, [transactions, dateFrom, dateTo]);

  // Search + sort transactions
  const filteredTransactions = useMemo(() => {
    let filtered = dateFilteredTransactions.filter((t) => {
      const query = searchQuery.toLowerCase();
      const matchesReceipt = t.receiptNumbers.some((r) =>
        r.toLowerCase().includes(query)
      );
      const matchesAmount = t.subtotal.toString().includes(query);
      const matchesId = t.id.toLowerCase().includes(query);
      return matchesReceipt || matchesAmount || matchesId || !query;
    });

    filtered.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'receiptNo':
          comparison = (a.receiptNumbers[0] || '').localeCompare(
            b.receiptNumbers[0] || ''
          );
          break;
        case 'date':
          comparison =
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
          break;
        case 'totalCost':
          comparison = a.subtotal - b.subtotal;
          break;
        case 'profit':
          comparison = a.profit - b.profit;
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [dateFilteredTransactions, searchQuery, sortField, sortOrder]);

  // Search + sort inventory
  const filteredProducts = useMemo(() => {
    return products.filter((p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field)
      return <ArrowUpDown className="h-3 w-3 ml-1 opacity-40" />;
    return sortOrder === 'asc' ? (
      <ArrowUp className="h-3 w-3 ml-1" />
    ) : (
      <ArrowDown className="h-3 w-3 ml-1" />
    );
  };

  const handleExportTransactions = () => {
    const exportData: ExcelData = {
      products: [],
      transactions: filteredTransactions,
    };
    exportToExcel(exportData);
    toast.success('Transactions exported successfully!');
  };

  const getProfitBadge = (profit: number) => {
    if (profit > 0)
      return (
        <Badge className="bg-[#00d084]/10 text-[#00d084] border border-[#00d084]/20 font-mono text-xs">
          +Rp {profit.toLocaleString('id-ID')}
        </Badge>
      );
    if (profit < 0)
      return (
        <Badge className="bg-red-500/10 text-red-500 border border-red-500/20 font-mono text-xs">
          Rp {profit.toLocaleString('id-ID')}
        </Badge>
      );
    return (
      <Badge className="bg-gray-100 text-gray-500 border border-gray-200 font-mono text-xs">
        Rp 0
      </Badge>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] w-[1400px] h-[90vh] flex flex-col p-0 gap-0 overflow-hidden bg-[#f8f9fa]">
        <DialogHeader className="px-8 pt-6 pb-4 bg-white border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="font-space font-bold text-xl text-[#1a1d29]">
                Dashboard Metrics
              </DialogTitle>
              <DialogDescription className="font-space text-sm text-[#1a1d29]/50 mt-1">
                Overview of your business performance
              </DialogDescription>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#1a1d29]/40" />
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-36 h-8 text-xs font-mono border-gray-200"
                placeholder="From"
              />
              <span className="text-xs text-[#1a1d29]/40">-</span>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-36 h-8 text-xs font-mono border-gray-200"
                placeholder="To"
              />
            </div>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-4 gap-4 mt-4">
            <MetricCard
              label="Total Stock Value"
              value={totalStockValue}
              icon={<Package className="h-5 w-5" />}
              iconBg="bg-blue-50"
              iconColor="text-blue-500"
            />
            <MetricCard
              label="Daily Cash Flow"
              value={dailyCashFlow}
              icon={<DollarSign className="h-5 w-5" />}
              iconBg="bg-emerald-50"
              iconColor="text-emerald-500"
            />
            <MetricCard
              label="Daily Profit"
              value={dailyProfit}
              icon={<TrendingUp className="h-5 w-5" />}
              iconBg="bg-teal-50"
              iconColor="text-teal-500"
            />
            <MetricCardCount
              label="Total Transactions"
              value={totalTransactionsToday}
              icon={<ShoppingCart className="h-5 w-5" />}
              iconBg="bg-amber-50"
              iconColor="text-amber-500"
            />
          </div>
        </DialogHeader>

        {/* Tabs */}
        <div className="px-8 pt-4 bg-white border-b border-gray-200">
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                setActiveTab('inventory');
                setSearchQuery('');
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-space font-medium transition-all ${
                activeTab === 'inventory'
                  ? 'bg-[#0066ff] text-white shadow-sm'
                  : 'text-[#1a1d29]/60 hover:text-[#1a1d29] hover:bg-gray-100'
              }`}
            >
              <Globe className="h-4 w-4" />
              Inventory
            </button>
            <button
              onClick={() => {
                setActiveTab('transactions');
                setSearchQuery('');
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-space font-medium transition-all ${
                activeTab === 'transactions'
                  ? 'bg-[#0066ff] text-white shadow-sm'
                  : 'text-[#1a1d29]/60 hover:text-[#1a1d29] hover:bg-gray-100'
              }`}
            >
              <ShoppingCart className="h-4 w-4" />
              Transactions
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden flex flex-col px-8 py-4">
          {/* Search & Export */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-space font-bold text-lg text-[#1a1d29]">
                {activeTab === 'transactions'
                  ? 'Transaction History'
                  : 'Inventory List'}
              </h2>
              <p className="font-space text-xs text-[#1a1d29]/50 mt-0.5">
                {activeTab === 'transactions'
                  ? 'View all completed transactions with receipt numbers and profit'
                  : 'View all products with stock levels'}
              </p>
            </div>
            {activeTab === 'transactions' && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportTransactions}
                className="font-space text-xs gap-2 border-gray-200"
              >
                <Download className="h-3.5 w-3.5" />
                Export Transactions
              </Button>
            )}
          </div>

          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#1a1d29]/30" />
            <Input
              placeholder={
                activeTab === 'transactions'
                  ? 'Search by receipt number or amount...'
                  : 'Search products...'
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white border-gray-200 text-[#1a1d29] placeholder:text-[#1a1d29]/30 font-space h-10"
            />
          </div>

          {/* Table */}
          <ScrollArea className="flex-1 rounded-lg border border-gray-200 bg-white">
            {activeTab === 'transactions' ? (
              <div className="min-w-full">
                {/* Table Header */}
                <div className="sticky top-0 z-10 bg-[#f8f9fa] border-b border-gray-200">
                  <div className="grid grid-cols-[140px_170px_1fr_140px_140px_140px_100px] px-4 py-3">
                    <button
                      onClick={() => handleSort('receiptNo')}
                      className="flex items-center text-xs font-space font-bold text-[#1a1d29]/70 hover:text-[#1a1d29] transition-colors"
                    >
                      Receipt No. <SortIcon field="receiptNo" />
                    </button>
                    <button
                      onClick={() => handleSort('date')}
                      className="flex items-center text-xs font-space font-bold text-[#1a1d29]/70 hover:text-[#1a1d29] transition-colors"
                    >
                      Date & Time <SortIcon field="date" />
                    </button>
                    <span className="text-xs font-space font-bold text-[#1a1d29]/70">
                      Items
                    </span>
                    <button
                      onClick={() => handleSort('totalCost')}
                      className="flex items-center text-xs font-space font-bold text-[#1a1d29]/70 hover:text-[#1a1d29] transition-colors"
                    >
                      Total Cost <SortIcon field="totalCost" />
                    </button>
                    <span className="text-xs font-space font-bold text-[#1a1d29]/70">
                      Cash Received
                    </span>
                    <button
                      onClick={() => handleSort('profit')}
                      className="flex items-center text-xs font-space font-bold text-[#1a1d29]/70 hover:text-[#1a1d29] transition-colors"
                    >
                      Profit <SortIcon field="profit" />
                    </button>
                    <span className="text-xs font-space font-bold text-[#1a1d29]/70">
                      Actions
                    </span>
                  </div>
                </div>

                {/* Table Body */}
                {filteredTransactions.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16">
                    <ShoppingCart className="h-10 w-10 text-[#1a1d29]/15 mb-3" />
                    <p className="font-space text-sm text-[#1a1d29]/30">
                      No transactions found
                    </p>
                  </div>
                ) : (
                  <div>
                    {filteredTransactions.map((transaction) => (
                      <div
                        key={transaction.id}
                        className="grid grid-cols-[140px_170px_1fr_140px_140px_140px_100px] px-4 py-3 border-b border-gray-100 hover:bg-gray-50/50 transition-colors items-center"
                      >
                        {/* Receipt No */}
                        <div className="font-mono text-sm text-[#1a1d29]">
                          {transaction.receiptNumbers.length > 0
                            ? transaction.receiptNumbers[0]
                            : '-'}
                        </div>

                        {/* Date & Time */}
                        <div>
                          <p className="font-space text-sm text-[#1a1d29]">
                            {format(
                              new Date(transaction.timestamp),
                              'dd MMM yyyy'
                            )}
                          </p>
                          <p className="font-mono text-xs text-[#1a1d29]/40">
                            {format(new Date(transaction.timestamp), 'HH:mm:ss')}
                          </p>
                        </div>

                        {/* Items */}
                        <div className="flex flex-col gap-0.5 pr-4">
                          {transaction.items.map((item, i) => (
                            <span
                              key={i}
                              className="text-sm text-[#1a1d29]"
                            >
                              <span className="font-space">{item.name}</span>
                              <span className="font-mono text-[#1a1d29]/40 ml-1">
                                x {item.quantity}
                              </span>
                            </span>
                          ))}
                        </div>

                        {/* Total Cost */}
                        <div className="font-mono text-sm text-[#1a1d29]">
                          Rp {transaction.subtotal.toLocaleString('id-ID')}
                        </div>

                        {/* Cash Received */}
                        <div className="font-mono text-sm text-[#1a1d29]">
                          Rp{' '}
                          {transaction.cashReceived.toLocaleString('id-ID')}
                        </div>

                        {/* Profit */}
                        <div>{getProfitBadge(transaction.profit)}</div>

                        {/* Actions */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => onEditTransaction(transaction)}
                            className="p-1.5 rounded-md hover:bg-gray-100 text-[#1a1d29]/40 hover:text-[#1a1d29] transition-colors"
                            title="Edit transaction"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (
                                confirm(
                                  'Are you sure you want to delete this transaction?'
                                )
                              ) {
                                onDeleteTransaction(transaction.id);
                              }
                            }}
                            className="p-1.5 rounded-md hover:bg-red-50 text-[#1a1d29]/40 hover:text-red-500 transition-colors"
                            title="Delete transaction"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* Inventory Tab */
              <div className="min-w-full">
                <div className="sticky top-0 z-10 bg-[#f8f9fa] border-b border-gray-200">
                  <div className="grid grid-cols-[1fr_120px_120px_120px_120px] px-4 py-3">
                    <span className="text-xs font-space font-bold text-[#1a1d29]/70">
                      Product Name
                    </span>
                    <span className="text-xs font-space font-bold text-[#1a1d29]/70">
                      Category
                    </span>
                    <span className="text-xs font-space font-bold text-[#1a1d29]/70 text-right">
                      Cost Price
                    </span>
                    <span className="text-xs font-space font-bold text-[#1a1d29]/70 text-right">
                      Sell Price
                    </span>
                    <span className="text-xs font-space font-bold text-[#1a1d29]/70 text-right">
                      Stock
                    </span>
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16">
                    <Package className="h-10 w-10 text-[#1a1d29]/15 mb-3" />
                    <p className="font-space text-sm text-[#1a1d29]/30">
                      No products found
                    </p>
                  </div>
                ) : (
                  <div>
                    {filteredProducts.map((product) => (
                      <div
                        key={product.id}
                        className="grid grid-cols-[1fr_120px_120px_120px_120px] px-4 py-3 border-b border-gray-100 hover:bg-gray-50/50 transition-colors items-center"
                      >
                        <div className="font-space text-sm text-[#1a1d29]">
                          {product.name}
                        </div>
                        <div>
                          <Badge
                            variant="outline"
                            className="font-space text-xs text-[#1a1d29]/60 border-gray-200"
                          >
                            {product.category}
                          </Badge>
                        </div>
                        <div className="font-mono text-sm text-[#1a1d29]/60 text-right">
                          Rp {product.costPrice.toLocaleString('id-ID')}
                        </div>
                        <div className="font-mono text-sm text-[#1a1d29] text-right">
                          Rp {product.price.toLocaleString('id-ID')}
                        </div>
                        <div className="text-right">
                          <Badge
                            className={`font-mono text-xs ${
                              product.stock <= 5
                                ? 'bg-[#ff9500]/10 text-[#ff9500] border border-[#ff9500]/20'
                                : product.stock <= 10
                                ? 'bg-amber-50 text-amber-600 border border-amber-200'
                                : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                            }`}
                          >
                            {product.stock}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function MetricCard({
  label,
  value,
  icon,
  iconBg,
  iconColor,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 px-4 py-3 flex items-center justify-between">
      <div>
        <p className="font-space text-xs text-[#1a1d29]/50">{label}</p>
        <p className="font-mono font-bold text-lg text-[#1a1d29] mt-0.5">
          Rp {value.toLocaleString('id-ID')}
        </p>
      </div>
      <div className={`${iconBg} ${iconColor} p-2.5 rounded-xl`}>{icon}</div>
    </div>
  );
}

function MetricCardCount({
  label,
  value,
  icon,
  iconBg,
  iconColor,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 px-4 py-3 flex items-center justify-between">
      <div>
        <p className="font-space text-xs text-[#1a1d29]/50">{label}</p>
        <p className="font-mono font-bold text-lg text-[#1a1d29] mt-0.5 italic">
          {value}
        </p>
      </div>
      <div className={`${iconBg} ${iconColor} p-2.5 rounded-xl`}>{icon}</div>
    </div>
  );
}
