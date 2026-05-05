<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\EventResource;
use App\Models\Event;
use App\Models\Metric;
use App\Services\MetricAggregator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class DashboardController extends Controller
{
    public function __construct(private MetricAggregator $aggregator) {}

    public function overview(Request $request): JsonResponse
    {
        $from = $request->get('from', now()->subDays(30)->toDateString());
        $to = $request->get('to', now()->toDateString());

        $cacheKey = "dashboard_overview_{$from}_{$to}";

        $data = Cache::remember($cacheKey, 300, function () use ($from, $to) {
            return $this->aggregator->getOverview($from, $to);
        });

        return response()->json(['success' => true, 'data' => $data]);
    }

    public function revenue(Request $request): JsonResponse
    {
        $from = $request->get('from', now()->subDays(30)->toDateString());
        $to = $request->get('to', now()->toDateString());
        $granularity = $request->get('granularity', 'day');

        $cacheKey = "dashboard_revenue_{$from}_{$to}_{$granularity}";

        $data = Cache::remember($cacheKey, 300, function () use ($from, $to, $granularity) {
            return $this->aggregator->getRevenueSeries($from, $to, $granularity);
        });

        return response()->json([
            'success' => true,
            'data' => [
                'series' => $data,
                'period' => "{$from} - {$to}",
                'granularity' => $granularity,
            ],
        ]);
    }

    public function users(Request $request): JsonResponse
    {
        $from = $request->get('from', now()->subDays(30)->toDateString());
        $to = $request->get('to', now()->toDateString());

        $cacheKey = "dashboard_users_{$from}_{$to}";

        $data = Cache::remember($cacheKey, 300, function () use ($from, $to) {
            return $this->aggregator->getUserBreakdown($from, $to);
        });

        return response()->json(['success' => true, 'data' => $data]);
    }

    public function events(Request $request): JsonResponse
    {
        $severity = $request->get('severity');

        $query = Event::query()
            ->with('user:id,name')
            ->latest('occurred_at');

        if ($severity) {
            $query->bySeverity($severity);
        }

        $events = $query->paginate(20);

        return response()->json([
            'success' => true,
            'data' => EventResource::collection($events)->resolve(),
            'meta' => [
                'pagination' => [
                    'current_page' => $events->currentPage(),
                    'last_page' => $events->lastPage(),
                    'per_page' => $events->perPage(),
                    'total' => $events->total(),
                    'from' => $events->firstItem(),
                    'to' => $events->lastItem(),
                ],
            ],
        ]);
    }

    public function sparklines(Request $request): JsonResponse
    {
        $data = Cache::remember('dashboard_sparklines', 300, function () {
            return $this->aggregator->getSparklines();
        });

        return response()->json(['success' => true, 'data' => $data]);
    }
}
