<?php

namespace App\Modules\Properties\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Modules\Properties\Models\SavedSearch;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SavedSearchController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $searches = SavedSearch::where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return $this->successResponse($searches);
    }

    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'max:100'],
            'filters' => ['required', 'array'],
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $search = SavedSearch::create([
            'user_id' => $request->user()->id,
            'name' => $request->name,
            'filters' => $request->filters,
        ]);

        return $this->successResponse($search, 'Búsqueda guardada', 201);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        SavedSearch::where('user_id', $request->user()->id)->where('id', $id)->delete();

        return $this->successResponse(null, 'Búsqueda eliminada');
    }
}
