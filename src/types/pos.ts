export interface Product {
  id: string;
  name: string;
  price: number;
  costPrice: number;
  stock: number;
  category: string;
  image?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  costPrice: number;
  quantity: number;
  receiptNumber?: string;
}

export interface Transaction {
  id: string;
  items: CartItem[];
  subtotal: number;
  profit: number;
  profitMargin: number;
  cashReceived: number;
  change: number;
  timestamp: Date;
  receiptNumbers: string[];
}

export type ProfitLevel = 'healthy' | 'thin' | 'loss';
