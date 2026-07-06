<?php

namespace App\Modules\Properties\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Modules\Blog\Models\BlogPost;
use App\Modules\Blog\Services\NeighborhoodBlogGeneratorService;
use App\Modules\Properties\Models\Property;
use App\Modules\Properties\Support\Areas;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class PropertyController extends Controller
{
    private const PROPERTY_TYPES = ['casa', 'departamento', 'ph', 'oficina', 'local', 'terreno', 'cochera'];
    private const CURRENCIES = ['ARS', 'USD'];

    public function __construct(private NeighborhoodBlogGeneratorService $blogGenerator)
    {
    }

    /**
     * Barrios de CABA + localidades del GBA, con cantidad de propiedades activas en cada uno.
     */
    public function areas(): JsonResponse
    {
        $counts = Property::active()
            ->whereIn('neighborhood', Areas::all())
            ->selectRaw('neighborhood, count(*) as total')
            ->groupBy('neighborhood')
            ->pluck('total', 'neighborhood');

        $blogSlugs = BlogPost::published()
            ->whereIn('neighborhood', Areas::all())
            ->pluck('slug', 'neighborhood');

        $map = fn (array $names) => collect($names)
            ->map(fn ($name) => [
                'name' => $name,
                'count' => $counts->get($name, 0),
                'blog_slug' => $blogSlugs->get($name),
            ])
            ->values();

        return $this->successResponse([
            'caba' => $map(Areas::CABA),
            'gba' => $map(Areas::GBA),
        ]);
    }

    /**
     * Listado público (teaser): sin dirección exacta ni datos de contacto, solo activas.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Property::active()->matchingFilters($request->all());

        switch ($request->get('sort')) {
            case 'price_asc':
                $query->orderBy('price', 'asc');
                break;
            case 'price_desc':
                $query->orderBy('price', 'desc');
                break;
            default:
                $query->orderBy('created_at', 'desc');
        }

        $perPage = min((int) $request->get('per_page', 20), 50);
        $properties = $query->paginate($perPage);
        $properties->getCollection()->transform(fn (Property $property) => $property->toTeaser());

        return $this->paginatedResponse($properties);
    }

    /**
     * Ficha completa — requiere login (auth:sanctum a nivel de ruta).
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $property = Property::with('owner:id,name,phone,avatar')->findOrFail($id);

        $isOwner = $property->owner_id === $request->user()->id;

        if ($property->status !== 'active' && !$isOwner) {
            return $this->errorResponse('Propiedad no disponible', 404);
        }

        return $this->successResponse($property);
    }

    public function myProperties(Request $request): JsonResponse
    {
        $properties = Property::where('owner_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return $this->paginatedResponse($properties);
    }

    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), $this->rules());

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $data = $validator->validated();
        $user = $request->user();

        if (!$user->hasRole('property_owner')) {
            $user->assignRole('property_owner');
        }

        $property = Property::create([
            ...$data,
            'owner_id' => $user->id,
            'status' => 'pending',
        ]);

        return $this->successResponse($property, 'Propiedad publicada. Va a quedar visible apenas se apruebe.', 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $property = Property::findOrFail($id);

        if ($property->owner_id !== $request->user()->id) {
            return $this->errorResponse('No autorizado', 403);
        }

        $validator = Validator::make($request->all(), $this->rules());

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $property->update($validator->validated());

        return $this->successResponse($property, 'Propiedad actualizada');
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $property = Property::findOrFail($id);

        if ($property->owner_id !== $request->user()->id && !$request->user()->hasAnyRole(['admin', 'super_admin'])) {
            return $this->errorResponse('No autorizado', 403);
        }

        $property->delete();

        return $this->successResponse(null, 'Propiedad eliminada');
    }

    // --- Moderación (admin) ---

    public function adminIndex(Request $request): JsonResponse
    {
        $query = Property::with('owner:id,name,email')->orderBy('created_at', 'desc');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return $this->paginatedResponse($query->paginate(20));
    }

    /**
     * El admin publica una propiedad a nombre de un usuario (o de sí mismo si no se indica owner_id).
     * A diferencia de store(), queda activa directo — no pasa por moderación.
     */
    public function adminStore(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            ...$this->rules(),
            'owner_id' => ['nullable', 'integer', 'exists:users,id'],
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $data = $validator->validated();
        $ownerId = $data['owner_id'] ?? $request->user()->id;
        unset($data['owner_id']);

        $owner = \App\Modules\Auth\Models\User::findOrFail($ownerId);
        if (!$owner->hasRole('property_owner')) {
            $owner->assignRole('property_owner');
        }

        $property = Property::create([
            ...$data,
            'owner_id' => $ownerId,
            'status' => 'active',
        ]);

        $this->blogGenerator->generateIfMissing($property);

        return $this->successResponse($property, 'Propiedad creada y publicada', 201);
    }

    public function approve(int $id): JsonResponse
    {
        $property = Property::findOrFail($id);
        $property->update(['status' => 'active']);

        $this->blogGenerator->generateIfMissing($property);

        return $this->successResponse($property, 'Propiedad aprobada');
    }

    public function reject(Request $request, int $id): JsonResponse
    {
        $property = Property::findOrFail($id);
        $property->update(['status' => 'rejected']);

        return $this->successResponse($property, 'Propiedad rechazada');
    }

    public function suspend(int $id): JsonResponse
    {
        $property = Property::findOrFail($id);
        $property->update(['status' => 'suspended']);

        return $this->successResponse($property, 'Propiedad suspendida');
    }

    private function rules(): array
    {
        return [
            'property_type' => ['required', Rule::in(self::PROPERTY_TYPES)],
            'address' => ['required', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:120'],
            'neighborhood' => ['nullable', 'string', 'max:120'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'rooms' => ['required', 'integer', 'min:1', 'max:50'],
            'bedrooms' => ['nullable', 'integer', 'min:0', 'max:50'],
            'bathrooms' => ['required', 'integer', 'min:1', 'max:20'],
            'has_kitchen' => ['nullable', 'boolean'],
            'covered_area_m2' => ['nullable', 'numeric', 'min:0'],
            'total_area_m2' => ['nullable', 'numeric', 'min:0'],
            'age' => ['nullable', 'integer', 'min:0', 'max:200'],
            'price' => ['required', 'numeric', 'min:0'],
            'currency' => ['required', Rule::in(self::CURRENCIES)],
            'expenses' => ['nullable', 'numeric', 'min:0'],
            'amenities' => ['nullable', 'array'],
            'amenities.*' => ['string', 'max:50'],
            'images' => ['nullable', 'array', 'max:20'],
            'images.*' => ['string', 'max:500'],
            'description' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
