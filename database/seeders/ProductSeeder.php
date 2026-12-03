<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Electronics', 'slug' => 'electronics'],
            ['name' => 'Fashion', 'slug' => 'fashion'],
            ['name' => 'Home & Living', 'slug' => 'home-living'],
        ];

        foreach ($categories as $categoryData) {
            $category = Category::updateOrCreate(['slug' => $categoryData['slug']], $categoryData);

            $products = match ($category->slug) {
                'electronics' => [
                    ['name' => 'Wireless Headphones', 'price' => 499000, 'stock' => 25, 'description' => 'Noise-cancelling wireless headphones.'],
                    ['name' => 'Mechanical Keyboard', 'price' => 750000, 'stock' => 15, 'description' => 'RGB mechanical keyboard for work and gaming.'],
                ],
                'fashion' => [
                    ['name' => 'Classic Cotton T-Shirt', 'price' => 149000, 'stock' => 40, 'description' => 'Comfortable cotton t-shirt for daily wear.'],
                    ['name' => 'Canvas Sneakers', 'price' => 399000, 'stock' => 20, 'description' => 'Casual canvas sneakers.'],
                ],
                default => [
                    ['name' => 'Ceramic Coffee Mug', 'price' => 89000, 'stock' => 30, 'description' => 'Minimal ceramic mug for hot drinks.'],
                    ['name' => 'Desk Organizer', 'price' => 129000, 'stock' => 18, 'description' => 'Keep your desk clean and organized.'],
                ],
            };

            foreach ($products as $productData) {
                Product::updateOrCreate(
                    ['slug' => str($productData['name'])->slug()],
                    [...$productData, 'slug' => str($productData['name'])->slug(), 'category_id' => $category->id]
                );
            }
        }
    }
}
