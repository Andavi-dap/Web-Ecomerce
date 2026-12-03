<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        return response()->json($request->user()->orders()->with('items.product')->latest()->paginate());
    }

    public function show(Request $request, Order $order)
    {
        $this->authorize('view', $order);

        return response()->json($order->load('items.product'));
    }
}
