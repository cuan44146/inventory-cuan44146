import * as XLSX from 'xlsx';
import { Product, Transaction } from '@/types/pos';

export interface ExcelData {
  products: Product[];
  transactions: Transaction[];
}

export const exportToExcel = (data: ExcelData) => {
  const workbook = XLSX.utils.book_new();

  // Products sheet
  const productsSheet = XLSX.utils.json_to_sheet(
    data.products.map(p => ({
      ID: p.id,
      Name: p.name,
      Category: p.category,
      'Unit Price': p.unitPrice,
      'Cost Price': p.costPrice,
      Stock: p.stock,
      'Min Stock': p.minStock,
    }))
  );
  XLSX.utils.book_append_sheet(workbook, productsSheet, 'Products');

  // Transactions sheet
  const transactionsSheet = XLSX.utils.json_to_sheet(
    data.transactions.map(t => ({
      'Receipt Number': t.receiptNumber,
      Date: new Date(t.timestamp).toLocaleString(),
      Items: t.items.length,
      Subtotal: t.subtotal,
      Discount: t.discount,
      Total: t.total,
      'Cash Received': t.cashReceived,
      Change: t.change,
      'Total Profit': t.totalProfit,
    }))
  );
  XLSX.utils.book_append_sheet(workbook, transactionsSheet, 'Transactions');

  // Write file
  XLSX.writeFile(workbook, `POS_Data_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const importFromExcel = (file: File): Promise<ExcelData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result as ArrayBuffer;
        const workbook = XLSX.read(data, { type: 'array' });

        // Parse Products
        const productsSheet = workbook.Sheets['Products'];
        const products = XLSX.utils.sheet_to_json(productsSheet) as any[];
        
        // Parse Transactions
        const transactionsSheet = workbook.Sheets['Transactions'];
        const transactions = XLSX.utils.sheet_to_json(transactionsSheet) as any[];

        // Map to typed objects
        const mappedProducts: Product[] = products.map(p => ({
          id: p.ID || '',
          name: p.Name || '',
          category: p.Category || '',
          unitPrice: Number(p['Unit Price']) || 0,
          costPrice: Number(p['Cost Price']) || 0,
          stock: Number(p.Stock) || 0,
          minStock: Number(p['Min Stock']) || 0,
        }));

        const mappedTransactions: Transaction[] = transactions.map(t => ({
          receiptNumber: t['Receipt Number'] || '',
          items: [],
          subtotal: Number(t.Subtotal) || 0,
          discount: Number(t.Discount) || 0,
          total: Number(t.Total) || 0,
          cashReceived: Number(t['Cash Received']) || 0,
          change: Number(t.Change) || 0,
          totalProfit: Number(t['Total Profit']) || 0,
          timestamp: new Date().getTime(),
        }));

        resolve({
          products: mappedProducts,
          transactions: mappedTransactions,
        });
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
};
