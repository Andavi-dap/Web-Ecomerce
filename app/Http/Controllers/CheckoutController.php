<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CheckoutController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'shipping_address' => 'required|string',
            'shipping_cost' => 'required|numeric|min:0',
        ]);

        $user = $request->user();

        $order = DB::transaction(function () use ($validated, $user) {
            $subtotal = 0;
            $orderItemsData = [];

            foreach ($validated['items'] as $item) {
                $product = Product::where('id', $item['product_id'])->lockForUpdate()->first();

                if ($product->stock < $item['quantity']) {
                    throw new \Exception("Insufficient stock for product: {$product->name}");
                }

                $product->decrement('stock', $item['quantity']);

                $itemTotal = $product->price * $item['quantity'];
                $subtotal += $itemTotal;

                $orderItemsData[] = [
                    'product_id' => $product->id,
                    'quantity' => $item['quantity'],
                    'price' => $product->price,
                ];
            }

            $totalAmount = $subtotal + $validated['shipping_cost'];

            $order = Order::create([
                'user_id' => $user->id,
                'total_amount' => $totalAmount,
                'shipping_cost' => $validated['shipping_cost'],
                'shipping_address' => $validated['shipping_address'],
                'status' => 'pending',
                'snap_token' => 'dummy-snap-token-'.uniqid(),
            ]);

            foreach ($orderItemsData as $itemData) {
                $order->items()->create($itemData);
            }

            // Clear user's cart items
            $user->cartItems()->delete();

            return $order;
        });

        return response()->json([
            'message' => 'Order created successfully',
            'order' => $order->load('items.product'),
            'snap_token' => $order->snap_token,
        ], 201);
    }
}
