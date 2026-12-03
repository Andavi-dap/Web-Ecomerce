'use client';

import { useEffect, useState } from 'react';

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      setIsLoggedIn(false);
      return;
    }

    const loadOrders = async () => {
      const token = localStorage.getItem('token');
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
      const res = await fetch(`${apiUrl}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setError('Unable to load orders. Please login first.');
        return;
      }
      const data = await res.json();
      setOrders(data.data || []);
    };

    loadOrders();
  }, []);

  if (!isLoggedIn) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold mb-4">Please Login to View Orders</h1>
        <a href="/login" className="bg-blue-600 text-white px-6 py-2 rounded inline-block">Login Now</a>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">My Orders</h1>
      {error && <p className="text-red-600">{error}</p>}
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="border rounded-lg p-4 flex justify-between">
            <div>
              <h2 className="font-semibold">Order #{order.id}</h2>
              <p>Total: Rp {order.total_amount}</p>
            </div>
            <span className="capitalize">{order.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
