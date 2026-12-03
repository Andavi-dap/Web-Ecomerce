'use client';

import { useCartStore } from '@/store/useCartStore';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Trash2, ShoppingBag } from 'lucide-react';

export default function CheckoutPage() {
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const router = useRouter();

  const [address, setAddress] = useState('');
  const [shippingCost, setShippingCost] = useState(20000);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('token')) setIsLoggedIn(false);
  }, []);

  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <div className="bg-indigo-50 w-16 h-16 rounded-2xl flex items-center justify-center text-indigo-600 mx-auto mb-4"><ShoppingBag className="w-8 h-8" /></div>
        <h1 className="text-2xl font-bold mb-2">Sign in required</h1>
        <p className="text-gray-500 mb-6 text-sm">Please sign in to view your cart and proceed to checkout.</p>
        <a href="/login" className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold shadow-sm hover:bg-indigo-700 transition-colors inline-block">Sign In</a>
      </div>
    );
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal + shippingCost;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

      const res = await fetch(`${apiUrl}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
          shipping_address: address,
          shipping_cost: shippingCost,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Checkout failed');

      clearCart();
      alert('Order created successfully!');
      router.push('/orders');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <div className="bg-indigo-50 w-16 h-16 rounded-2xl flex items-center justify-center text-indigo-600 mx-auto mb-4"><ShoppingBag className="w-8 h-8" /></div>
        <h1 className="text-2xl font-bold mb-2">Your cart is empty</h1>
        <p className="text-gray-500 mb-6 text-sm">Explore our catalog and find something you love.</p>
        <a href="/products" className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold shadow-sm hover:bg-indigo-700 transition-colors inline-block">Explore catalog</a>
      </div>
    );
  }

  return (
    <main className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>
        {error && <div className="bg-rose-50 text-rose-700 p-4 rounded-xl mb-6 text-sm">{error}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleCheckout} className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Shipping Information</h2>
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Delivery Address</label>
                <textarea required value={address} onChange={(e) => setAddress(e.target.value)} className="w-full bg-gray-50 border border-gray-300 rounded-xl p-3 text-sm text-gray-900 placeholder-gray-500 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" rows={4} placeholder="Enter full delivery address..." />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-semibold text-gray-900 mb-2">Courier Service</label>
                <select value={shippingCost} onChange={(e) => setShippingCost(Number(e.target.value))} className="w-full bg-gray-50 border border-gray-300 rounded-xl p-3 text-sm text-gray-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
                  <option value={20000}>JNE Regular - Rp 20.000</option>
                  <option value={45000}>JNE YES - Rp 45.000</option>
                </select>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-semibold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all disabled:bg-gray-300">
              {loading ? 'Processing order...' : 'Place Order & Pay'}
            </button>
          </form>

          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
              <h2 className="text-lg font-bold text-gray-900 pb-2 border-b">Order Summary</h2>
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between items-center text-sm">
                    <div>
                      <p className="font-semibold text-gray-900">{item.name}</p>
                      <p className="text-xs font-medium text-gray-600">Qty: {item.quantity}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-gray-900">Rp {(item.price * item.quantity).toLocaleString('id-ID')}</span>
                      <button type="button" onClick={() => removeItem(item.id)} className="text-rose-500 hover:text-rose-700"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-gray-900 font-medium"><span>Subtotal</span><span>Rp {subtotal.toLocaleString('id-ID')}</span></div>
                <div className="flex justify-between text-gray-900 font-medium"><span>Shipping</span><span>Rp {shippingCost.toLocaleString('id-ID')}</span></div>
                <div className="flex justify-between font-bold text-lg text-gray-900 pt-2 border-t"><span>Total</span><span>Rp {total.toLocaleString('id-ID')}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
