<?php

namespace App\Modules\Blog\Services;

use App\Modules\Blog\Models\BlogPost;
use App\Modules\Properties\Models\Property;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class NeighborhoodBlogGeneratorService
{
    private string $apiKey;
    private string $model = 'gemini-3.5-flash';

    public function __construct()
    {
        $this->apiKey = config('services.gemini.key', '');
    }

    /**
     * Genera un post de blog sobre el barrio de $property, solo si todavía no existe uno.
     * Se llama cuando una propiedad queda activa (aprobada o cargada por admin).
     */
    public function generateIfMissing(Property $property): ?BlogPost
    {
        if (!$property->neighborhood) {
            return null;
        }

        if (BlogPost::where('neighborhood', $property->neighborhood)->exists()) {
            return null;
        }

        $generated = $this->enhanceWithAI($property->neighborhood, $property->city, $property->property_type, $property->amenities);

        return BlogPost::create([
            'title' => $generated['title'],
            'slug' => BlogPost::generateUniqueSlug($generated['title']),
            'excerpt' => $generated['excerpt'],
            'content' => $generated['content'],
            'cover_image' => $property->images[0] ?? null,
            'neighborhood' => $property->neighborhood,
            'city' => $property->city,
            'triggered_by_property_id' => $property->id,
            'status' => 'published',
            'published_at' => now(),
        ]);
    }

    /**
     * Vuelve a redactar el contenido de un post existente (ej. si el admin no quedó conforme,
     * o si recién se configuró GEMINI_API_KEY y antes se había generado con el fallback genérico).
     */
    public function regenerate(BlogPost $post): BlogPost
    {
        $property = $post->triggered_by_property_id
            ? Property::find($post->triggered_by_property_id)
            : null;

        $generated = $this->enhanceWithAI(
            $post->neighborhood,
            $post->city,
            $property?->property_type,
            $property?->amenities,
        );

        $post->update([
            'title' => $generated['title'],
            'slug' => BlogPost::generateUniqueSlug($generated['title'], $post->id),
            'excerpt' => $generated['excerpt'],
            'content' => $generated['content'],
        ]);

        return $post->fresh();
    }

    private function enhanceWithAI(string $neighborhood, ?string $city, ?string $propertyType, ?array $amenities): array
    {
        $amenitiesText = $amenities ? implode(', ', $amenities) : null;

        $contextLines = array_filter([
            "Barrio/localidad: {$neighborhood}",
            $city ? "Ciudad: {$city}" : null,
            $propertyType ? "Tipo de propiedad recién publicada: {$propertyType}" : null,
            $amenitiesText ? "Amenities de esta propiedad: {$amenitiesText}" : null,
        ]);

        $prompt = <<<PROMPT
Eres el editor de contenido de AlquilerDirecto, una plataforma argentina donde los propietarios publican
directamente sus propiedades en alquiler (sin inmobiliaria intermediaria) en Buenos Aires y alrededores.

Tu tarea: escribir un post de blog sobre el barrio/localidad "{$neighborhood}" ({$city}), Argentina,
para alguien que está buscando alquilar ahí. Acaba de publicarse la primera propiedad de ese barrio en la plataforma.

CONTEXTO:
{$this->formatLines($contextLines)}

INSTRUCCIONES:
- Escribí en español rioplatense (voseo), tono cercano pero informativo
- Contá cómo es el barrio: qué tipo de zona es (residencial, comercial, universitaria, etc.)
- Mencioná qué hay en los alrededores: transporte (subte/colectivos/trenes si aplica), plazas o parques,
  gastronomía, comercios, vida nocturna — usá tu conocimiento real de {$neighborhood} en Buenos Aires
- Destacá 2 o 3 beneficios concretos de alquilar en esa zona
- Cerrá invitando a ver las propiedades disponibles en AlquilerDirecto
- 3 párrafos cortos (máximo 90 palabras cada uno)
- No inventes direcciones ni datos hiper específicos que no sepas con certeza

FORMATO DE RESPUESTA (JSON estricto, sin markdown):
{
  "title": "Título atractivo mencionando el barrio (máximo 12 palabras)",
  "excerpt": "Una sola oración gancho (máximo 20 palabras)",
  "content": "Párrafo 1.\n\nPárrafo 2.\n\nPárrafo 3 con llamada a la acción."
}
PROMPT;

        try {
            if (empty($this->apiKey)) {
                return $this->fallback($neighborhood, $city);
            }

            $url = "https://generativelanguage.googleapis.com/v1beta/models/{$this->model}:generateContent";

            $response = Http::timeout(20)
                ->withHeaders([
                    'Content-Type' => 'application/json',
                    'x-goog-api-key' => $this->apiKey,
                ])
                ->post($url, [
                    'contents' => [
                        ['parts' => [['text' => $prompt]]],
                    ],
                    'generationConfig' => [
                        'maxOutputTokens' => 768,
                        'temperature' => 0.7,
                    ],
                ]);

            if ($response->successful()) {
                $text = $response->json('candidates.0.content.parts.0.text', '');
                $text = preg_replace('/^```(?:json)?\s*/i', '', trim($text));
                $text = preg_replace('/\s*```$/', '', $text);
                $decoded = json_decode($text, true);
                if ($decoded && isset($decoded['title'], $decoded['excerpt'], $decoded['content'])) {
                    return $decoded;
                }
            }

            Log::warning('Blog AI (Gemini): unexpected response', ['status' => $response->status(), 'body' => $response->body()]);
        } catch (\Throwable $e) {
            Log::error('Blog AI (Gemini): API call failed', ['error' => $e->getMessage()]);
        }

        return $this->fallback($neighborhood, $city);
    }

    private function fallback(string $neighborhood, ?string $city): array
    {
        $place = $city ? "{$neighborhood}, {$city}" : $neighborhood;

        return [
            'title' => "Alquilar en {$neighborhood}: lo que tenés que saber",
            'excerpt' => "Ya hay propiedades disponibles en {$neighborhood}. Te contamos por qué es una buena zona para vivir.",
            'content' => "Se acaba de publicar la primera propiedad en alquiler de {$place} en AlquilerDirecto.\n\n"
                . "{$neighborhood} es una de las zonas de Buenos Aires y alrededores con más movimiento, con buena conectividad "
                . "de transporte público, comercios de cercanía y espacios verdes, lo que la convierte en una opción cómoda "
                . "tanto para vivir solo como en familia.\n\n"
                . "Alquilar directo con el propietario significa menos intermediarios y trámites más simples. "
                . "Mirá las propiedades disponibles en {$neighborhood} y contactá directo al dueño en AlquilerDirecto.",
        ];
    }

    private function formatLines(array $lines): string
    {
        return implode("\n", array_map(fn ($l) => "- {$l}", $lines));
    }
}
