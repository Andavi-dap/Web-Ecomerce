'use client';

import { useCartStore } from '@/store/useCartStore';
import { useState } from 'react';

export default function AddToCartButton({ product }: { product: any }) {
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <button
      onClick={handleAdd}
      className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
        added ? 'bg-green-600 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'
      }`}
    >
      {added ? 'Added to Cart ✓' : 'Add to Cart'}
    </button>
  );
}
