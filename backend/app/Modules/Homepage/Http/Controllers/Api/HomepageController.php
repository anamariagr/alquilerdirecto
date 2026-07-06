<?php

namespace App\Modules\Homepage\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Modules\Homepage\Models\HomepageBanner;
use App\Modules\Homepage\Models\HomepageSection;
use App\Modules\Homepage\Models\HomepageLayout;
use App\Modules\Properties\Models\Property;
use App\Modules\Properties\Support\Areas;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class HomepageController extends Controller
{
    private const BANNER_POSITIONS = ['hero', 'sidebar', 'between_sections', 'popup'];
    private const SECTION_TYPES = ['hero', 'featured_properties', 'areas', 'banner', 'testimonials', 'newsletter', 'custom_html'];
    private const AUDIENCES = ['all', 'property_owner', 'client'];

    // ==================== BANNERS ====================

    public function banners(): JsonResponse
    {
        return $this->successResponse(HomepageBanner::orderBy('position')->orderBy('order')->get());
    }

    public function activeBanners(): JsonResponse
    {
        return $this->successResponse(HomepageBanner::active()->orderBy('position')->orderBy('order')->get());
    }

    public function createBanner(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), $this->bannerRules());

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $banner = HomepageBanner::create($validator->validated());

        return $this->successResponse($banner, 'Banner creado', 201);
    }

    public function updateBanner(Request $request, int $id): JsonResponse
    {
        $banner = HomepageBanner::findOrFail($id);

        $validator = Validator::make($request->all(), $this->bannerRules(sometimes: true));

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $banner->update($validator->validated());

        return $this->successResponse($banner->fresh(), 'Banner actualizado');
    }

    public function deleteBanner(int $id): JsonResponse
    {
        HomepageBanner::findOrFail($id)->delete();

        return $this->successResponse(null, 'Banner eliminado');
    }

    // ==================== SECTIONS ====================

    public function sections(): JsonResponse
    {
        return $this->successResponse(HomepageSection::orderBy('order')->get());
    }

    public function activeSections(): JsonResponse
    {
        return $this->successResponse($this->hydrateSections(HomepageSection::active()->get()));
    }

    public function createSection(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'max:255'],
            'type' => ['required', Rule::in(self::SECTION_TYPES)],
            'title' => ['nullable', 'string', 'max:255'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'configuration' => ['nullable', 'array'],
            'items' => ['nullable', 'array'],
            'layout' => ['nullable', Rule::in(['grid', 'slider', 'list', 'masonry'])],
            'columns' => ['nullable', 'integer', 'min:1', 'max:6'],
            'is_active' => ['nullable', 'boolean'],
            'background_color' => ['nullable', 'string', 'max:20'],
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $data = $validator->validated();
        $maxOrder = HomepageSection::max('order') ?? -1;

        $section = HomepageSection::create([
            ...$data,
            'key' => Str::slug($data['name']) . '-' . Str::random(4),
            'order' => $maxOrder + 1,
        ]);

        return $this->successResponse($section, 'Sección creada', 201);
    }

    public function updateSection(Request $request, int $id): JsonResponse
    {
        $section = HomepageSection::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'name' => ['sometimes', 'string', 'max:255'],
            'type' => ['sometimes', Rule::in(self::SECTION_TYPES)],
            'title' => ['sometimes', 'nullable', 'string', 'max:255'],
            'subtitle' => ['sometimes', 'nullable', 'string', 'max:255'],
            'configuration' => ['sometimes', 'nullable', 'array'],
            'items' => ['sometimes', 'nullable', 'array'],
            'layout' => ['sometimes', Rule::in(['grid', 'slider', 'list', 'masonry'])],
            'columns' => ['sometimes', 'integer', 'min:1', 'max:6'],
            'is_active' => ['sometimes', 'boolean'],
            'background_color' => ['sometimes', 'string', 'max:20'],
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $section->update($validator->validated());

        return $this->successResponse($section->fresh(), 'Sección actualizada');
    }

    public function reorderSections(Request $request): JsonResponse
    {
        foreach ($request->input('order', []) as $index => $sectionId) {
            HomepageSection::where('id', $sectionId)->update(['order' => $index]);
        }

        return $this->successResponse(null, 'Orden actualizado');
    }

    public function deleteSection(int $id): JsonResponse
    {
        HomepageSection::findOrFail($id)->delete();

        return $this->successResponse(null, 'Sección eliminada');
    }

    // ==================== LAYOUT / SETTINGS ====================

    public function layout(): JsonResponse
    {
        return $this->successResponse($this->defaultLayout());
    }

    public function updateLayout(Request $request): JsonResponse
    {
        $layout = $this->defaultLayout();
        $layout->update($request->only(['settings']));

        return $this->successResponse($layout->fresh(), 'Configuración actualizada');
    }

    public function activeLayout(): JsonResponse
    {
        return $this->successResponse([
            'layout' => $this->defaultLayout(),
            'sections' => $this->hydrateSections(HomepageSection::active()->get()),
            'banners' => HomepageBanner::active()->orderBy('position')->orderBy('order')->get(),
        ]);
    }

    public function availableTypes(): JsonResponse
    {
        return $this->successResponse([
            'banner_positions' => [
                ['value' => 'hero', 'label' => 'Hero (arriba de todo)'],
                ['value' => 'sidebar', 'label' => 'Barra lateral'],
                ['value' => 'between_sections', 'label' => 'Entre secciones'],
                ['value' => 'popup', 'label' => 'Popup / Modal'],
            ],
            'section_types' => [
                ['value' => 'hero', 'label' => 'Hero / Intro'],
                ['value' => 'featured_properties', 'label' => 'Propiedades destacadas'],
                ['value' => 'areas', 'label' => 'Barrios destacados'],
                ['value' => 'banner', 'label' => 'Banner promocional'],
                ['value' => 'testimonials', 'label' => 'Testimonios'],
                ['value' => 'newsletter', 'label' => 'Suscripción / Newsletter'],
                ['value' => 'custom_html', 'label' => 'HTML personalizado'],
            ],
            'audiences' => self::AUDIENCES,
        ]);
    }

    /**
     * Rellena cada sección con datos reales según su tipo (propiedades destacadas, barrios, etc.)
     * para que el frontend público no tenga que hacer llamadas extra.
     */
    private function hydrateSections($sections)
    {
        return $sections->map(function (HomepageSection $section) {
            $data = $section->toArray();

            if ($section->type === 'featured_properties') {
                $limit = $section->getConfig('limit', $section->columns * 2 ?: 8);
                $data['properties'] = Property::active()
                    ->orderBy('created_at', 'desc')
                    ->limit($limit)
                    ->get()
                    ->map->toTeaser();
            }

            if ($section->type === 'areas') {
                $limit = $section->getConfig('limit', 8);
                $counts = Property::active()
                    ->whereIn('neighborhood', Areas::all())
                    ->selectRaw('neighborhood, count(*) as total')
                    ->groupBy('neighborhood')
                    ->pluck('total', 'neighborhood');

                $data['areas'] = collect(Areas::all())
                    ->map(fn ($name) => ['name' => $name, 'count' => $counts->get($name, 0)])
                    ->sortByDesc('count')
                    ->take($limit)
                    ->values();
            }

            return $data;
        });
    }

    private function defaultLayout(): HomepageLayout
    {
        return HomepageLayout::firstOrCreate(
            ['is_default' => true],
            ['name' => 'Layout principal', 'settings' => []]
        );
    }

    private function bannerRules(bool $sometimes = false): array
    {
        $req = fn (array $rules) => $sometimes ? ['sometimes', ...$rules] : $rules;

        return [
            'title' => $req(['required', 'string', 'max:255']),
            'subtitle' => ['nullable', 'string', 'max:255'],
            'media_type' => $req(['required', Rule::in(['image', 'video', 'gif'])]),
            'media_url' => $req(['required', 'string', 'max:2048']),
            'mobile_media_url' => ['nullable', 'string', 'max:2048'],
            'link_url' => ['nullable', 'string', 'max:2048'],
            'link_text' => ['nullable', 'string', 'max:100'],
            'position' => $req(['required', Rule::in(self::BANNER_POSITIONS)]),
            'is_active' => ['nullable', 'boolean'],
            'starts_at' => ['nullable', 'date'],
            'expires_at' => ['nullable', 'date'],
            'order' => ['nullable', 'integer'],
            'target_audience' => ['nullable', Rule::in(self::AUDIENCES)],
        ];
    }
}
