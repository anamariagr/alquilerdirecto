<?php

namespace App\Modules\Blog\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Modules\Blog\Models\BlogPost;
use App\Modules\Blog\Services\NeighborhoodBlogGeneratorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class AdminBlogController extends Controller
{
    public function __construct(private NeighborhoodBlogGeneratorService $blogGenerator)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $query = BlogPost::orderBy('created_at', 'desc');

        if ($request->filled('neighborhood')) {
            $query->where('neighborhood', $request->neighborhood);
        }

        return $this->paginatedResponse($query->paginate(20));
    }

    public function show(int $id): JsonResponse
    {
        return $this->successResponse(BlogPost::findOrFail($id));
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $post = BlogPost::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'title' => ['sometimes', 'string', 'max:255'],
            'excerpt' => ['sometimes', 'nullable', 'string', 'max:500'],
            'content' => ['sometimes', 'string'],
            'cover_image' => ['sometimes', 'nullable', 'string', 'max:500'],
            'status' => ['sometimes', Rule::in(['draft', 'published'])],
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $post->update($validator->validated());

        return $this->successResponse($post, 'Artículo actualizado');
    }

    public function regenerate(int $id): JsonResponse
    {
        $post = BlogPost::findOrFail($id);
        $post = $this->blogGenerator->regenerate($post);

        return $this->successResponse($post, 'Artículo regenerado');
    }

    public function destroy(int $id): JsonResponse
    {
        BlogPost::findOrFail($id)->delete();

        return $this->successResponse(null, 'Artículo eliminado');
    }
}
