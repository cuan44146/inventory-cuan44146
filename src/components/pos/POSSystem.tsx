import { useState, useEffect } from 'react';
import { Product, CartItem, Transaction } from '@/types/pos';
import { mockProducts } from '@/data/mockProducts';
import { ProductCard } from './ProductCard';
import { CartPanel } from './CartPanel';
import { PaymentDialog } from './PaymentDialog';
import { DiscountDialog } from './DiscountDialog';
import { ProductDialog } from './ProductDialog';
import { TransactionHistory } from './TransactionHistory';
import { OfflineIndicator } from './OfflineIndicator';
import { StorageIndicator } from './StorageIndicator';
import { ImportDialog } from './ImportDialog';
import { DashboardMetrics } from './DashboardMetrics';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { History, Search, Download, Upload, RefreshCw, Plus, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { startAutoBackup } from '@/lib/backup';
import { exportToExcel, ExcelData } from '@/lib/excel';

export function POSSystem() {
  // Inisialisasi products dengan mock data jika belum ada di localStorage
  const [products, setProducts] = useLocalStorage<Product[]>('pos_products', mockProducts);
  const [cart, setCart] = useLocalStorage<CartItem[]>('pos_cart', []);
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('pos_transactions', []);
  const [searchQuery, setSearchQuery] = useState('');
  const [discount, setDiscount] = useState(0);
  
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [showDiscountDialog, setShowDiscountDialog] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showProductDialog, setShowProductDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showDashboardMetrics, setShowDashboardMetrics] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Auto-backup setiap 5 menit
  useEffect(() => {
    const cleanup = startAutoBackup(
      () => products,
      () => transactions,
      () => cart
    );
    
    return cleanup;
  }, [products, transactions, cart]);

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalProfit = cart.reduce(
    (sum, item) => sum + (item.price - item.costPrice) * item.quantity,
    0
  );
  const profitMargin = subtotal > 0 ? (totalProfit / subtotal) * 100 : 0;

  const getProfitColor = () => {
    if (profitMargin >= 30) return 'text-[#00d084]';
    if (profitMargin >= 15) return 'text-[#ff9500]';
    return 'text-red-500';
  };

  const handleAddToCart = (product: Product) => {
    const existingItem = cart.find(item => item.productId === product.id);
    
    if (existingItem) {
      setCart(cart.map(item =>
        item.productId === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      const newItem: CartItem = {
        productId: product.id,
        name: product.name,
        price: product.price,
        costPrice: product.costPrice,
        quantity: 1,
        receiptNumber: undefined
      };
      setCart([...cart, newItem]);
    }

    toast.success(`${product.name} added to cart`);
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(productId);
      return;
    }

    setCart(cart.map(item =>
      item.productId === productId
        ? { ...item, quantity }
        : item
    ));
  };

  const handleUpdateReceiptNumber = (productId: string, receiptNumber: string) => {
    setCart(cart.map(item =>
      item.productId === productId
        ? { ...item, receiptNumber: receiptNumber || undefined }
        : item
    ));
  };

  const handleRemoveItem = (productId: string) => {
    setCart(cart.filter(item => item.productId !== productId));
    toast.info('Item removed from cart');
  };

  const handleClearCart = () => {
    setCart([]);
    setDiscount(0);
    toast.info('Cart cleared');
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setShowPaymentDialog(true);
  };

  const handleApplyDiscount = (discountAmount: number) => {
    setDiscount(discountAmount);
    toast.success(`Discount applied: Rp ${discountAmount.toLocaleString('id-ID')}`);
  };

  const handlePaymentConfirm = (cashReceived: number) => {
    const finalTotal = subtotal - discount;
    const change = cashReceived - finalTotal;
    const receiptNumbers = cart
      .filter(item => item.receiptNumber)
      .map(item => item.receiptNumber!);

    const transaction: Transaction = {
      id: `TRX-${Date.now()}`,
      items: [...cart],
      subtotal,
      profit: totalProfit,
      profitMargin,
      cashReceived,
      change,
      timestamp: new Date(),
      receiptNumbers
    };

    // Update stock
    const updatedProducts = products.map(product => {
      const cartItem = cart.find(item => item.productId === product.id);
      if (cartItem) {
        return {
          ...product,
          stock: product.stock - cartItem.quantity
        };
      }
      return product;
    });

    setProducts(updatedProducts);
    setTransactions([transaction, ...transactions]);
    setCart([]);
    setDiscount(0);
    setShowPaymentDialog(false);

    toast.success('Transaction completed!', {
      description: `Change: Rp ${change.toLocaleString('id-ID')}`
    });
  };

  // Export semua data ke file Excel
  const handleExportData = () => {
    const exportData: ExcelData = {
      products,
      transactions
    };
    
    exportToExcel(exportData);
    toast.success('Data exported to Excel successfully!');
  };

  // Import data dari file Excel
  const handleImportData = (data: ExcelData) => {
    if (data.products) {
      setProducts(data.products);
    }
    if (data.transactions) {
      setTransactions(data.transactions);
    }
    
    toast.success('Data imported from Excel successfully!');
  };

  // Reset semua data ke default
  const handleResetData = () => {
    if (confirm('Are you sure? This will reset all products and clear transactions.')) {
      setProducts(mockProducts);
      setTransactions([]);
      setCart([]);
      toast.success('Data reset to default');
    }
  };

  // Delete transaction
  const handleDeleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
    toast.success('Transaction deleted');
  };

  // Edit transaction (basic: update receipt numbers)
  const handleEditTransaction = (transaction: Transaction) => {
    const newReceipt = prompt('Edit receipt number:', transaction.receiptNumbers[0] || '');
    if (newReceipt !== null) {
      setTransactions(transactions.map(t =>
        t.id === transaction.id
          ? { ...t, receiptNumbers: newReceipt ? [newReceipt] : [] }
          : t
      ));
      toast.success('Transaction updated');
    }
  };

  // Simpan atau update produk
  const handleSaveProduct = (product: Product) => {
    const existingIndex = products.findIndex(p => p.id === product.id);
    
    if (existingIndex >= 0) {
      // Update existing product
      const updatedProducts = [...products];
      updatedProducts[existingIndex] = product;
      setProducts(updatedProducts);
      toast.success('Product updated successfully!');
    } else {
      // Add new product
      setProducts([...products, product]);
      toast.success('Product added successfully!');
    }
    
    setShowProductDialog(false);
    setEditingProduct(null);
  };

  return (
    <div className="h-screen w-screen bg-[#1a1d29] noise-texture overflow-hidden">
      <div className="h-full flex flex-col">
        <div className="flex-1 flex overflow-hidden">
          {/* Main Product Area - 60% */}
          <div className="flex-1 flex flex-col">
            {/* Header */}
            <div className="bg-[#1a1d29] border-b border-[#2a2f3d] px-8 py-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="font-space font-bold text-3xl text-[#f8f9fa]">
                    Point of Sale
                  </h1>
                  <div className="flex items-center gap-3 mt-1">
                    <p className="font-mono text-sm text-[#f8f9fa]/60">
                      {products.length} products available
                    </p>
                    <OfflineIndicator />
                    <StorageIndicator />
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingProduct(null);
                      setShowProductDialog(true);
                    }}
                    className="border-[#2a2f3d] bg-[#1a1d29] hover:bg-[#2a2f3d] text-[#f8f9fa] font-space"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Product
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportData}
                    className="border-[#2a2f3d] bg-[#1a1d29] hover:bg-[#2a2f3d] text-[#f8f9fa] font-space"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowImportDialog(true)}
                    className="border-[#2a2f3d] bg-[#1a1d29] hover:bg-[#2a2f3d] text-[#f8f9fa] font-space"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Import
                  </Button>
                  <input
                    id="import-input"
                    type="file"
                    accept=".json"
                    onChange={handleImportData}
                    className="hidden"
                  />
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleResetData}
                    className="border-[#2a2f3d] bg-[#1a1d29] hover:bg-[#2a2f3d] text-[#f8f9fa] font-space"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Reset
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => setShowHistory(true)}
                    className="border-[#2a2f3d] bg-[#1a1d29] hover:bg-[#2a2f3d] text-[#f8f9fa] font-space font-semibold"
                  >
                    <History className="h-4 w-4 mr-2" />
                    History
                  </Button>
                </div>
              </div>

              {/* Search and Dashboard Metrics */}
              <div className="flex gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#f8f9fa]/40" />
                  <Input
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-[#2a2f3d] border-[#2a2f3d] text-[#f8f9fa] placeholder:text-[#f8f9fa]/40 font-space"
                  />
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDashboardMetrics(true)}
                  className="border-[#2a2f3d] bg-[#2a2f3d] hover:bg-[#3a3f4d] text-[#f8f9fa] font-space font-semibold h-10 px-4 gap-2"
                >
                  <BarChart3 className="h-4 w-4 text-[#0066ff]" />
                  Dashboard Metrics
                </Button>
              </div>
            </div>

            {/* Product Grid */}
            <div className="flex-1 overflow-y-auto px-8 py-6">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredProducts.map((product, index) => (
                  <div
                    key={product.id}
                    style={{
                      animation: `fadeIn 0.5s ease-out ${index * 0.04}s both`
                    }}
                  >
                    <ProductCard
                      product={product}
                      onAdd={handleAddToCart}
                    />
                  </div>
                ))}
              </div>
              
              {filteredProducts.length === 0 && (
                <div className="flex items-center justify-center h-full">
                  <p className="font-space text-[#f8f9fa]/40">No products found</p>
                </div>
              )}
            </div>
          </div>

          {/* Cart Panel - 40% */}
          <div className="w-[40%] max-w-[480px]">
            <CartPanel
              items={cart}
              onUpdateQuantity={handleUpdateQuantity}
              onUpdateReceiptNumber={handleUpdateReceiptNumber}
              onRemoveItem={handleRemoveItem}
              onClearCart={handleClearCart}
              onCheckout={handleCheckout}
              onApplyDiscount={() => setShowDiscountDialog(true)}
              subtotal={subtotal}
              discount={discount}
              totalProfit={totalProfit}
              profitMargin={profitMargin}
            />
          </div>
        </div>

        {/* Transaction Summary Bar */}
        {cart.length > 0 && (
          <div className="bg-[#1a1d29] border-t-2 border-[#0066ff] shadow-[0_-8px_24px_rgba(0,0,0,0.3)] px-8 py-4">
            <div className="flex items-center justify-between max-w-7xl mx-auto">
              <div className="flex items-center gap-8">
                <div>
                  <p className="font-space text-xs text-[#f8f9fa]/60 mb-0.5">
                    {discount > 0 ? 'Subtotal' : 'Total'}
                  </p>
                  <p className="font-mono font-bold text-2xl text-[#f8f9fa]">
                    Rp {subtotal.toLocaleString('id-ID')}
                  </p>
                </div>
                
                {discount > 0 && (
                  <>
                    <div className="h-10 w-px bg-[#2a2f3d]" />
                    
                    <div>
                      <p className="font-space text-xs text-[#f8f9fa]/60 mb-0.5">Discount</p>
                      <p className="font-mono font-bold text-2xl text-[#ff9500]">
                        -Rp {discount.toLocaleString('id-ID')}
                      </p>
                    </div>
                    
                    <div className="h-10 w-px bg-[#2a2f3d]" />
                    
                    <div>
                      <p className="font-space text-xs text-[#f8f9fa]/60 mb-0.5">Final Total</p>
                      <p className="font-mono font-bold text-2xl text-[#0066ff]">
                        Rp {(subtotal - discount).toLocaleString('id-ID')}
                      </p>
                    </div>
                  </>
                )}
                
                <div className="h-10 w-px bg-[#2a2f3d]" />
                
                <div>
                  <p className="font-space text-xs text-[#f8f9fa]/60 mb-0.5">Profit Margin</p>
                  <p className={`font-mono font-bold text-2xl ${getProfitColor()}`}>
                    +Rp {totalProfit.toLocaleString('id-ID')}
                  </p>
                </div>

                <div className="h-10 w-px bg-[#2a2f3d]" />
                
                <div>
                  <p className="font-space text-xs text-[#f8f9fa]/60 mb-0.5">Margin %</p>
                  <Badge 
                    className={`${
                      profitMargin >= 30 
                        ? 'bg-[#00d084]/20 text-[#00d084] border-[#00d084]/30' 
                        : profitMargin >= 15 
                        ? 'bg-[#ff9500]/20 text-[#ff9500] border-[#ff9500]/30'
                        : 'bg-red-500/20 text-red-500 border-red-500/30'
                    } font-mono font-bold text-lg px-3 py-1 border`}
                  >
                    {profitMargin.toFixed(1)}%
                  </Badge>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-space text-xs text-[#f8f9fa]/60 mb-0.5">Items in cart</p>
                  <p className="font-mono font-semibold text-lg text-[#f8f9fa]">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)} items
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Dialogs */}
      <DiscountDialog
        open={showDiscountDialog}
        onClose={() => setShowDiscountDialog(false)}
        onApply={handleApplyDiscount}
        subtotal={subtotal}
      />

      <PaymentDialog
        open={showPaymentDialog}
        onClose={() => setShowPaymentDialog(false)}
        onConfirm={handlePaymentConfirm}
        subtotal={subtotal - discount}
      />

      <TransactionHistory
        open={showHistory}
        onClose={() => setShowHistory(false)}
        transactions={transactions}
      />

      <ProductDialog
        open={showProductDialog}
        onClose={() => {
          setShowProductDialog(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
        product={editingProduct}
        categories={categories}
      />

      <ImportDialog
        open={showImportDialog}
        onClose={() => setShowImportDialog(false)}
        onImport={handleImportData}
      />

      <DashboardMetrics
        open={showDashboardMetrics}
        onClose={() => setShowDashboardMetrics(false)}
        products={products}
        transactions={transactions}
        onDeleteTransaction={handleDeleteTransaction}
        onEditTransaction={handleEditTransaction}
      />

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
