<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MetricResource;
use App\Models\Metric;
use App\Services\AnalyticsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class AnalyticsController extends Controller
{
    public function __construct(private AnalyticsService $service) {}

    public function metrics(Request $request): JsonResponse
    {
        $request->validate([
            'category' => ['required', 'in:revenue,users,performance,conversion'],
            'from' => ['required', 'date'],
            'to' => ['required', 'date', 'after_or_equal:from'],
            'granularity' => ['in:hour,day,week,month'],
        ]);

        $category = $request->get('category');
        $from = $request->get('from');
        $to = $request->get('to');
        $granularity = $request->get('granularity', 'day');

        $cacheKey = "analytics_metrics_{$category}_{$from}_{$to}_{$granularity}";

        $series = Cache::remember($cacheKey, 300, fn() =>
            $this->service->getTimeSeries($category, $from, $to, $granularity)
        );

        return response()->json([
            'success' => true,
            'data' => [
                'category' => $category,
                'series' => $series,
                'from' => $from,
                'to' => $to,
            ],
        ]);
    }

    public function comparison(Request $request): JsonResponse
    {
        $request->validate([
            'period_a_from' => ['required', 'date'],
            'period_a_to' => ['required', 'date'],
            'period_b_from' => ['required', 'date'],
            'period_b_to' => ['required', 'date'],
            'metric' => ['required', 'string'],
        ]);

        $data = $this->service->getComparison(
            $request->get('period_a_from'),
            $request->get('period_a_to'),
            $request->get('period_b_from'),
            $request->get('period_b_to'),
            $request->get('metric'),
        );

        return response()->json(['success' => true, 'data' => $data]);
    }

    public function breakdown(Request $request): JsonResponse
    {
        $request->validate([
            'metric' => ['required', 'string'],
            'group_by' => ['required', 'in:source,category,day'],
            'from' => ['required', 'date'],
            'to' => ['required', 'date'],
        ]);

        $data = $this->service->getBreakdown(
            $request->get('metric'),
            $request->get('group_by'),
            $request->get('from'),
            $request->get('to'),
        );

        return response()->json(['success' => true, 'data' => $data]);
    }

    public function raw(Request $request): JsonResponse
    {
        $request->validate([
            'page' => ['integer', 'min:1'],
            'per_page' => ['integer', 'min:1', 'max:100'],
            'sort' => ['in:recorded_at,value,name,category,source'],
            'direction' => ['in:asc,desc'],
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date'],
            'category' => ['nullable', 'in:revenue,users,performance,conversion'],
        ]);

        $query = Metric::query();

        if ($request->has('category')) {
            $query->byCategory($request->get('category'));
        }

        if ($request->has('from') && $request->has('to')) {
            $query->byDateRange($request->get('from'), $request->get('to'));
        }

        $sort = $request->get('sort', 'recorded_at');
        $direction = $request->get('direction', 'desc');
        $query->orderBy($sort, $direction);

        $metrics = $query->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => MetricResource::collection($metrics)->resolve(),
            'meta' => [
                'pagination' => [
                    'current_page' => $metrics->currentPage(),
                    'last_page' => $metrics->lastPage(),
                    'per_page' => $metrics->perPage(),
                    'total' => $metrics->total(),
                    'from' => $metrics->firstItem(),
                    'to' => $metrics->lastItem(),
                ],
            ],
        ]);
    }
}
