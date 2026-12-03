import Link from 'next/link';
import { Search, SlidersHorizontal, ArrowRight } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  slug: string;
  price: string;
  category?: { name: string };
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; min_price?: string; max_price?: string; page?: string }>;
}) {
  const params = await searchParams;
  const search = params.search || '';
  const minPrice = params.min_price || '';
  const maxPrice = params.max_price || '';
  const page = params.page || '1';
  const query = new URLSearchParams();
  if (search) query.append('search', search);
  if (minPrice) query.append('min_price', minPrice);
  if (maxPrice) query.append('max_price', maxPrice);
  query.append('page', page);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
  const res = await fetch(`${apiUrl}/products?${query.toString()}`, { cache: 'no-store' });
  const data = await res.json();
  const products: Product[] = data.data || [];

  return (
    <main className="bg-slate-50 min-h-screen">
      <section className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <p className="text-indigo-200 font-semibold text-sm uppercase tracking-widest mb-3">Curated for you</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">Find what moves you.</h1>
          <p className="text-indigo-100 max-w-xl text-lg">Discover quality products designed to fit your everyday life.</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative pb-16">
        <form method="GET" className="bg-white rounded-2xl shadow-xl shadow-indigo-100/50 p-4 sm:p-5 mb-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3.5 top-3.5 w-5 h-5 text-gray-500" />
              <input type="text" name="search" defaultValue={search} placeholder="Search products..." className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-11 pr-4 text-sm text-gray-900 placeholder-gray-500 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            <input type="number" name="min_price" defaultValue={minPrice} placeholder="Min price" className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-500 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            <input type="number" name="max_price" defaultValue={maxPrice} placeholder="Max price" className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-500 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
          </div>
          <button type="submit" className="mt-3 w-full sm:w-auto bg-gray-900 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-indigo-600 transition-colors flex items-center justify-center gap-2">
            <SlidersHorizontal className="w-4 h-4" /> Apply filters
          </button>
        </form>

        <div className="flex items-center justify-between mb-5">
          <div><h2 className="text-2xl font-bold text-gray-900">All products</h2><p className="text-gray-500 text-sm mt-1">{data.total || products.length} products available</p></div>
        </div>

        {products.length === 0 ? (
          <div className="bg-white rounded-2xl p-16 text-center text-gray-500">No products found.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product) => (
              <article key={product.id} className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="h-52 bg-gradient-to-br from-indigo-50 to-violet-100 flex items-center justify-center text-indigo-300 text-5xl font-bold">{product.name.charAt(0)}</div>
                <div className="p-5">
                  <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-2">{product.category?.name}</p>
                  <h3 className="font-bold text-gray-900 truncate mb-3">{product.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-gray-900">Rp {Number(product.price).toLocaleString('id-ID')}</span>
                    <Link href={`/products/${product.slug}`} className="p-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-indigo-600 hover:text-white transition-colors"><ArrowRight className="w-4 h-4" /></Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
