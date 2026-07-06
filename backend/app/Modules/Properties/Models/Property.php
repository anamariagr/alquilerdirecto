<?php

namespace App\Modules\Properties\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Property extends Model
{
    use HasFactory;

    protected $fillable = [
        'owner_id',
        'status',
        'operation',
        'property_type',
        'address',
        'city',
        'neighborhood',
        'latitude',
        'longitude',
        'rooms',
        'bedrooms',
        'bathrooms',
        'has_kitchen',
        'covered_area_m2',
        'total_area_m2',
        'age',
        'price',
        'currency',
        'expenses',
        'amenities',
        'images',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'has_kitchen' => 'boolean',
            'amenities' => 'array',
            'images' => 'array',
            'latitude' => 'decimal:6',
            'longitude' => 'decimal:6',
            'price' => 'decimal:2',
            'expenses' => 'decimal:2',
            'covered_area_m2' => 'decimal:2',
            'total_area_m2' => 'decimal:2',
        ];
    }

    public function owner()
    {
        return $this->belongsTo(\App\Modules\Auth\Models\User::class, 'owner_id');
    }

    public function favoritedBy()
    {
        return $this->belongsToMany(\App\Modules\Auth\Models\User::class, 'property_favorites', 'property_id', 'user_id');
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeByType($query, string $type)
    {
        return $query->where('property_type', $type);
    }

    public function scopeByCity($query, string $city)
    {
        return $query->where('city', 'like', '%' . $city . '%');
    }

    public function scopeByNeighborhood($query, string $neighborhood)
    {
        return $query->where('neighborhood', 'like', '%' . $neighborhood . '%');
    }

    public function scopeByPriceRange($query, ?float $min, ?float $max)
    {
        if ($min !== null) {
            $query->where('price', '>=', $min);
        }
        if ($max !== null) {
            $query->where('price', '<=', $max);
        }
        return $query;
    }

    /**
     * Aplica el mismo set de filtros que usa el listado público y las búsquedas guardadas.
     * $filters usa las mismas keys que los query params de /properties (property_type, city, ...).
     */
    public function scopeMatchingFilters($query, array $filters)
    {
        if (!empty($filters['property_type'])) {
            $query->byType($filters['property_type']);
        }
        if (!empty($filters['city'])) {
            $query->byCity($filters['city']);
        }
        if (!empty($filters['neighborhood'])) {
            $query->byNeighborhood($filters['neighborhood']);
        }
        if (!empty($filters['currency'])) {
            $query->where('currency', $filters['currency']);
        }
        if (!empty($filters['min_price']) || !empty($filters['max_price'])) {
            $query->byPriceRange(
                isset($filters['min_price']) ? (float) $filters['min_price'] : null,
                isset($filters['max_price']) ? (float) $filters['max_price'] : null
            );
        }
        if (!empty($filters['rooms'])) {
            $query->where('rooms', '>=', (int) $filters['rooms']);
        }
        if (!empty($filters['bedrooms'])) {
            $query->where('bedrooms', '>=', (int) $filters['bedrooms']);
        }
        if (!empty($filters['bathrooms'])) {
            $query->where('bathrooms', '>=', (int) $filters['bathrooms']);
        }
        if (!empty($filters['amenities'])) {
            $amenities = is_array($filters['amenities']) ? $filters['amenities'] : explode(',', $filters['amenities']);
            foreach ($amenities as $amenity) {
                $query->whereJsonContains('amenities', $amenity);
            }
        }
        if (!empty($filters['published_within_days'])) {
            $query->where('created_at', '>=', now()->subDays((int) $filters['published_within_days']));
        }

        return $query;
    }

    /**
     * Campos visibles en el listado público (teaser): sin dirección exacta ni datos de contacto.
     */
    public function toTeaser(): array
    {
        return [
            'id' => $this->id,
            'property_type' => $this->property_type,
            'operation' => $this->operation,
            'city' => $this->city,
            'neighborhood' => $this->neighborhood,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'rooms' => $this->rooms,
            'bedrooms' => $this->bedrooms,
            'bathrooms' => $this->bathrooms,
            'covered_area_m2' => $this->covered_area_m2,
            'total_area_m2' => $this->total_area_m2,
            'price' => $this->price,
            'currency' => $this->currency,
            'amenities' => $this->amenities,
            'images' => $this->images,
            'created_at' => $this->created_at,
        ];
    }
}
