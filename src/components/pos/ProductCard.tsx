import { Product } from '@/types/pos';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => void;
}

export function ProductCard({ product, onAdd }: ProductCardProps) {
  const isLowStock = product.stock < 10;
  
  return (
    <div 
      className="group relative bg-[#f8f9fa] border border-[#2a2f3d]/10 rounded-lg overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
      onClick={() => onAdd(product)}
    >
      <div className="aspect-square overflow-hidden bg-[#1a1d29]/5">
        {product.image ? (
          <img 
            src={product.image} 
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0066ff]/10 to-[#0066ff]/5">
            <span className="text-4xl font-space font-bold text-[#0066ff]/20">
              {product.name.charAt(0)}
            </span>
          </div>
        )}
      </div>
      
      <div className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-space font-semibold text-sm text-[#1a1d29] leading-tight flex-1">
            {product.name}
          </h3>
          {isLowStock && (
            <Badge variant="outline" className="bg-[#ff9500]/10 text-[#ff9500] border-[#ff9500]/30 text-xs shrink-0">
              Low
            </Badge>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="font-mono font-bold text-lg text-[#0066ff]">
              Rp {product.price.toLocaleString('id-ID')}
            </p>
            <p className="font-mono text-xs text-[#1a1d29]/50">
              Stock: {product.stock}
            </p>
          </div>
          
          <Button
            size="icon"
            className="bg-[#0066ff] hover:bg-[#0052cc] text-white h-9 w-9 rounded-full shadow-lg"
            onClick={(e) => {
              e.stopPropagation();
              onAdd(product);
            }}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
