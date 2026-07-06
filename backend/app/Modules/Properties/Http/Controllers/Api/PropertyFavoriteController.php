<?php

namespace App\Modules\Properties\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Modules\Properties\Models\Property;
use App\Modules\Properties\Models\PropertyFavorite;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PropertyFavoriteController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $properties = Property::whereHas('favoritedBy', function ($q) use ($request) {
            $q->where('user_id', $request->user()->id);
        })->orderBy('created_at', 'desc')->get();

        return $this->successResponse($properties->map->toTeaser());
    }

    public function store(Request $request, int $propertyId): JsonResponse
    {
        Property::findOrFail($propertyId);

        $favorite = PropertyFavorite::firstOrCreate([
            'user_id' => $request->user()->id,
            'property_id' => $propertyId,
        ]);

        return $this->successResponse($favorite, 'Agregado a favoritos', 201);
    }

    public function destroy(Request $request, int $propertyId): JsonResponse
    {
        PropertyFavorite::where('user_id', $request->user()->id)
            ->where('property_id', $propertyId)
            ->delete();

        return $this->successResponse(null, 'Quitado de favoritos');
    }
}
