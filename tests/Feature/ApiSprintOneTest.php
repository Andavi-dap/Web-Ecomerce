<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApiSprintOneTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_and_login(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'password' => 'password123',
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure(['access_token', 'user']);

        $loginResponse = $this->postJson('/api/login', [
            'email' => 'john@example.com',
            'password' => 'password123',
        ]);

        $loginResponse->assertStatus(200)
            ->assertJsonStructure(['access_token']);
    }

    public function test_admin_can_manage_products_and_customer_cannot(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $customer = User::factory()->create(['role' => 'customer']);
        $category = Category::create(['name' => 'Electronics', 'slug' => 'electronics']);

        // Customer cannot create product
        $this->actingAs($customer)
            ->postJson('/api/products', [
                'name' => 'Laptop',
                'category_id' => $category->id,
                'price' => 1500.00,
                'stock' => 10,
            ])
            ->assertStatus(403);

        // Admin can create product
        $response = $this->actingAs($admin)
            ->postJson('/api/products', [
                'name' => 'Laptop',
                'category_id' => $category->id,
                'price' => 1500.00,
                'stock' => 10,
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('product.name', 'Laptop')
            ->assertJsonPath('product.slug', 'laptop');

        // Public can view products with filtering
        $publicResponse = $this->getJson('/api/products?search=lap&min_price=1000');
        $publicResponse->assertStatus(200)
            ->assertJsonCount(1, 'data');
    }
}
