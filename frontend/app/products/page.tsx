import Link from 'next/link';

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
  const res = await fetch(`${apiUrl}/products?${query.toString()}`, {
    cache: 'no-store',
  });
  const data = await res.json();
  const products = data.data || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Product Catalog</h1>

      {/* Filter Form */}
      <form method="GET" className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8 bg-gray-50 p-4 rounded-lg shadow-sm">
        <input
          type="text"
          name="search"
          defaultValue={search}
          placeholder="Search products..."
          className="border p-2 rounded"
        />
        <input
          type="number"
          name="min_price"
          defaultValue={minPrice}
          placeholder="Min Price"
          className="border p-2 rounded"
        />
        <input
          type="number"
          name="max_price"
          defaultValue={maxPrice}
          placeholder="Max Price"
          className="border p-2 rounded"
        />
        <button type="submit" className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
          Filter
        </button>
      </form>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((product: any) => (
          <div key={product.id} className="border rounded-lg p-4 shadow flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-semibold mb-2">{product.name}</h2>
              <p className="text-gray-600 text-sm mb-2">{product.category?.name}</p>
              <p className="text-lg font-bold text-green-600 mb-4">${product.price}</p>
            </div>
            <Link
              href={`/products/${product.slug}`}
              className="block text-center bg-gray-900 text-white py-2 rounded hover:bg-gray-800"
            >
              View Details
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
