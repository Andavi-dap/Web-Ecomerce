import { notFound } from 'next/navigation';
import AddToCartButton from '@/components/AddToCartButton';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

async function getProduct(slug: string) {
  const res = await fetch(`${apiUrl}/products`, { cache: 'no-store' });
  const data = await res.json();
  const product = (data.data || []).find((p: any) => p.slug === slug);
  return product || null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return { title: 'Product Not Found' };
  }

  return {
    title: `${product.name} | Web E-Commerce`,
    description: product.description || `Buy ${product.name} online at the best price.`,
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-gray-200 h-80 rounded-lg flex items-center justify-center text-gray-500">
          Product Image
        </div>
        <div>
          <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
          <p className="text-gray-600 mb-4">Category: {product.category?.name}</p>
          <p className="text-2xl font-bold text-green-600 mb-6">${product.price}</p>
          <p className="text-gray-700 mb-6">{product.description || 'No description available.'}</p>
          <p className="text-sm text-gray-500 mb-6">Stock available: {product.stock}</p>
          <AddToCartButton product={product} />
        </div>
      </div>
    </div>
  );
}
