'use client';

import { useCartStore } from '@/store/useCartStore';
import Link from 'next/link';

export default function Navbar() {
  const items = useCartStore((state) => state.items);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/products" className="text-xl font-bold text-blue-600">
          Web E-Commerce
        </Link>
        <div className="flex items-center space-x-6">
          <Link href="/products" className="text-gray-600 hover:text-blue-600">
            Products
          </Link>
          <Link href="/checkout" className="text-gray-600 hover:text-blue-600 relative">
            Cart
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">
                {totalItems}
              </span>
            )}
          </Link>
          <Link href="/orders" className="text-gray-600 hover:text-blue-600">
            Orders
          </Link>
        </div>
      </div>
    </nav>
  );
}
