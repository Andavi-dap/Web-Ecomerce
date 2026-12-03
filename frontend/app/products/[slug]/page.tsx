import { notFound } from 'next/navigation';
import AddToCartButton from '@/components/AddToCartButton';
import { ArrowLeft, ShieldCheck, Truck } from 'lucide-react';
import Link from 'next/link';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

async function getProduct(slug: string) {
  const res = await fetch(`${apiUrl}/products/${slug}`, { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: 'Product Not Found' };
  return { title: `${product.name} | Velora Store`, description: product.description };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  return (
    <main className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link href="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-indigo-600 mb-8"><ArrowLeft className="w-4 h-4" /> Back to Catalog</Link>
        <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="h-96 bg-gradient-to-br from-indigo-50 to-violet-100 rounded-2xl flex items-center justify-center text-indigo-300 text-8xl font-bold">{product.name.charAt(0)}</div>
          <div className="flex flex-col justify-between">
            <div>
              <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-semibold tracking-wide uppercase mb-3">{product.category?.name}</span>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
              <div className="text-2xl font-bold text-indigo-600 mb-6">Rp {Number(product.price).toLocaleString('id-ID')}</div>
              <p className="text-gray-600 leading-relaxed mb-6">{product.description || 'No description provided.'}</p>
              <div className="text-sm font-medium text-gray-500 mb-6">Stock available: <span className="text-gray-900 font-bold">{product.stock}</span></div>
            </div>
            <div className="space-y-6 pt-6 border-t border-gray-100">
              <AddToCartButton product={product} />
              <div className="grid grid-cols-2 gap-4 text-xs font-medium text-gray-500">
                <div className="flex items-center gap-2"><Truck className="w-4 h-4 text-indigo-600" /> Fast Delivery</div>
                <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-indigo-600" /> Authentic Guarantee</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
