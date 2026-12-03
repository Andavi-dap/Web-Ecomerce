<?php

namespace App\Http\Controllers;

use App\Services\RajaOngkirService;
use Illuminate\Http\Request;

class ShippingController extends Controller
{
    public function cost(Request $request, RajaOngkirService $rajaOngkir)
    {
        $validated = $request->validate([
            'origin' => 'required|integer',
            'destination' => 'required|integer',
            'weight' => 'required|integer|min:1',
            'courier' => 'required|string|in:jne,pos,tiki,sicepat,jnt,anteraja',
        ]);

        return response()->json($rajaOngkir->getCost(
            $validated['origin'],
            $validated['destination'],
            $validated['weight'],
            $validated['courier'],
        ));
    }

    public function provinces(RajaOngkirService $rajaOngkir)
    {
        return response()->json($rajaOngkir->getProvinces());
    }

    public function cities(Request $request, RajaOngkirService $rajaOngkir)
    {
        $validated = $request->validate(['province' => 'required|integer']);

        return response()->json($rajaOngkir->getCities($validated['province']));
    }
}
