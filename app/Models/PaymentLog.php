<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PaymentLog extends Model
{
    protected $fillable = ['order_id', 'payload', 'status'];

    protected function casts(): array
    {
        return ['payload' => 'array'];
    }
}
