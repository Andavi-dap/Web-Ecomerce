<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class RajaOngkirService
{
    protected string $apiKey;

    protected string $baseUrl;

    public function __construct()
    {
        $this->apiKey = config('services.rajaongkir.api_key');
        // Default to starter endpoint, can be adjusted based on account type
        $this->baseUrl = 'https://api.rajaongkir.com/starter';
    }

    public function getCost(int $origin, int $destination, int $weight, string $courier)
    {
        $response = Http::withHeaders([
            'key' => $this->apiKey,
        ])->post("{$this->baseUrl}/cost", [
            'origin' => $origin,
            'destination' => $destination,
            'weight' => $weight,
            'courier' => $courier,
        ]);

        if ($response->failed()) {
            throw new \Exception('Failed to fetch shipping cost from RajaOngkir: '.$response->body());
        }

        return $response->json();
    }

    public function getProvinces()
    {
        $response = Http::withHeaders([
            'key' => $this->apiKey,
        ])->get("{$this->baseUrl}/province");

        return $response->json();
    }

    public function getCities(int $provinceId)
    {
        $response = Http::withHeaders([
            'key' => $this->apiKey,
        ])->get("{$this->baseUrl}/city", [
            'province' => $provinceId,
        ]);

        return $response->json();
    }
}
