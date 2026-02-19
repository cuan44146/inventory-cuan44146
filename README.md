# POS Cart with Receipt & Payment Tracking

A streamlined Point of Sale system for small retail businesses featuring inventory tracking, profit calculation, and receipt management.

## Features

### 🛒 **Product Catalog & Inventory**
- Visual product grid with stock level indicators
- Real-time stock tracking with low-stock warnings
- Category-based filtering (All, Beverages, Bakery, Dairy, Snacks, Food)
- Search functionality across all products
- Product images with elegant fallback design

### 💳 **Smart Cart Management**
- Persistent side panel showing active cart items
- Quantity adjustment with plus/minus controls
- Individual item removal with visual feedback
- Receipt number tracking for incoming stock
- Real-time profit margin calculation per item
- Color-coded profit indicators (Green: Healthy 30%+, Amber: Thin 15-30%, Red: <15%)

### 💰 **Payment Processing**
- Calculator-style cash input interface
- Automatic change calculation
- Quick amount buttons for common denominations
- Visual validation for insufficient payment
- Transaction confirmation with success animation

### 📊 **Transaction Analytics**
- Fixed bottom summary bar showing:
  - Current subtotal
  - Total profit margin
  - Percentage profit
  - Items in cart count
- Transaction history drawer with complete details
- Receipt number association for stock tracking
- Timestamp and profit breakdown per transaction

### 🎨 **Design System**
- **Typography**: Space Grotesk (headings) + JetBrains Mono (numbers)
- **Color Palette**:
  - Deep Charcoal: `#1a1d29` (main background)
  - Crisp White: `#f8f9fa` (data fields)
  - Electric Blue: `#0066ff` (actionable elements)
  - Mint Green: `#00d084` (success/healthy profit)
  - Amber: `#ff9500` (warnings/thin margins)
- **Animations**:
  - Product grid fade-in with stagger
  - Cart items slide-in from right
  - Odometer-style number updates
  - Success pulse on transaction complete

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS + Custom animations
- **UI Components**: Radix UI + shadcn/ui
- **State Management**: React hooks
- **Build Tool**: Vite
- **Icons**: Lucide React
- **Notifications**: Sonner

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Project Structure

```
src/
├── components/
│   ├── pos/
│   │   ├── POSSystem.tsx          # Main POS container
│   │   ├── ProductCard.tsx        # Product display card
│   │   ├── CartPanel.tsx          # Active cart sidebar
│   │   ├── CartItem.tsx           # Individual cart item
│   │   ├── PaymentDialog.tsx      # Payment processing modal
│   │   ├── ReceiptDialog.tsx      # Receipt number input
│   │   └── TransactionHistory.tsx # History drawer
│   └── ui/                        # shadcn/ui components
├── types/
│   └── pos.ts                     # TypeScript interfaces
├── data/
│   └── mockProducts.ts            # Sample product data
└── index.css                      # Global styles + animations
```

## Key Interactions

1. **Add Product**: Click product card → Optional receipt number → Item added to cart
2. **Adjust Quantity**: Use +/- buttons (single tap or long press for rapid increment)
3. **Process Payment**: Click "Proceed to Payment" → Enter cash amount → Confirm
4. **View History**: Click "History" button → Swipe-up drawer shows all transactions
5. **Stock Updates**: Automatic inventory deduction on transaction complete

## Profit Calculation

- **Per Item**: `(Price - Cost Price) × Quantity`
- **Profit Margin**: `((Total Profit / Subtotal) × 100)%`
- **Color Coding**:
  - 🟢 Green: ≥30% margin (healthy)
  - 🟠 Amber: 15-30% margin (thin)
  - 🔴 Red: <15% margin (loss territory)

## Future Enhancements

- Backend integration (Supabase/Convex)
- Receipt printing functionality
- Multi-user/shift management
- Advanced analytics dashboard
- Barcode scanner integration
- Tax calculation
- Discount management
- Customer loyalty tracking

---

**Design Archetype**: Swiss International with Technical Precision  
**Built with**: ⚡ Vite + React + TypeScript + Tailwind CSS
