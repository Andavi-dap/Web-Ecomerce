<?php

namespace App\Http\Controllers;

use App\Jobs\SendInvoiceEmail;
use App\Models\Order;
use App\Models\PaymentLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class MidtransWebhookController extends Controller
{
    public function handle(Request $request)
    {
        $payload = $request->all();

        Log::info('Midtrans Webhook Received:', $payload);

        $orderId = $payload['order_id'] ?? null;
        $statusCode = $payload['status_code'] ?? null;
        $grossAmount = $payload['gross_amount'] ?? null;
        $serverKey = config('services.midtrans.server_key');
        $signatureKey = $payload['signature_key'] ?? null;
        $transactionStatus = $payload['transaction_status'] ?? null;
        $fraudStatus = $payload['fraud_status'] ?? null;

        // Verify Signature
        $calculatedSignature = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);

        if ($signatureKey && $calculatedSignature !== $signatureKey) {
            return response()->json(['message' => 'Invalid signature key'], 403);
        }

        $order = Order::find($orderId);

        if (! $order) {
            return response()->json(['message' => 'Order not found'], 404);
        }

        // Idempotency check: if already paid, just log & return
        PaymentLog::create([
            'order_id' => $order->id,
            'payload' => $payload,
            'status' => $transactionStatus,
        ]);

        if ($order->status === 'paid') {
            return response()->json(['message' => 'Order already processed']);
        }

        if (($transactionStatus == 'capture' && $fraudStatus == 'accept') || $transactionStatus == 'settlement') {
            $order->update(['status' => 'paid']);
            SendInvoiceEmail::dispatch($order)->onQueue('emails');
        } elseif (in_array($transactionStatus, ['cancel', 'deny', 'expire'])) {
            $order->update(['status' => 'cancelled']);
            // Optional: restore stock if needed
        }

        return response()->json(['message' => 'Webhook handled successfully']);
    }
}
