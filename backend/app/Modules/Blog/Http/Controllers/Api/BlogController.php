<?php

namespace App\Modules\Blog\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Modules\Blog\Models\BlogPost;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BlogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = BlogPost::published()->orderBy('published_at', 'desc');

        if ($request->filled('neighborhood')) {
            $query->where('neighborhood', $request->neighborhood);
        }

        return $this->paginatedResponse($query->paginate(12));
    }

    public function show(string $slug): JsonResponse
    {
        $post = BlogPost::published()->where('slug', $slug)->firstOrFail();

        return $this->successResponse($post);
    }
}
