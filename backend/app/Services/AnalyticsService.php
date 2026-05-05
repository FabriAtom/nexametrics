<?php

namespace App\Services;

use App\Models\Metric;
use Illuminate\Support\Facades\DB;

class AnalyticsService
{
    public function getTimeSeries(
        string $category,
        string $from,
        string $to,
        string $granularity = 'day'
    ): array {
        $format = match ($granularity) {
            'hour' => '%Y-%m-%d %H:00:00',
            'week' => '%Y-%u',
            'month' => '%Y-%m',
            default => '%Y-%m-%d',
        };

        return Metric::byCategory($category)
            ->byDateRange($from, $to)
            ->select(
                DB::raw("DATE_FORMAT(recorded_at, '{$format}') as date"),
                DB::raw('AVG(value) as value')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn($row) => ['date' => $row->date, 'value' => round($row->value, 4)])
            ->toArray();
    }

    public function getComparison(
        string $aFrom,
        string $aTo,
        string $bFrom,
        string $bTo,
        string $metric
    ): array {
        [$category, $source] = array_pad(explode(':', $metric, 2), 2, null);

        $buildSeries = function (string $from, string $to) use ($category) {
            return Metric::byCategory($category)
                ->byDateRange($from, $to)
                ->select(
                    DB::raw("DATE_FORMAT(recorded_at, '%Y-%m-%d') as date"),
                    DB::raw('AVG(value) as value')
                )
                ->groupBy('date')
                ->orderBy('date')
                ->get()
                ->map(fn($row) => ['date' => $row->date, 'value' => round($row->value, 4)])
                ->toArray();
        };

        return [
            'period_a' => [
                'label' => "{$aFrom} – {$aTo}",
                'series' => $buildSeries($aFrom, $aTo),
            ],
            'period_b' => [
                'label' => "{$bFrom} – {$bTo}",
                'series' => $buildSeries($bFrom, $bTo),
            ],
        ];
    }

    public function getBreakdown(
        string $metric,
        string $groupBy,
        string $from,
        string $to
    ): array {
        $query = Metric::byDateRange($from, $to);

        if ($groupBy === 'source') {
            $items = $query->select('source as name', DB::raw('SUM(value) as value'))
                ->groupBy('source')
                ->orderByDesc('value')
                ->get();
        } elseif ($groupBy === 'category') {
            $items = $query->select('category as name', DB::raw('SUM(value) as value'))
                ->groupBy('category')
                ->orderByDesc('value')
                ->get();
        } else {
            $items = $query->select(
                DB::raw("DATE_FORMAT(recorded_at, '%Y-%m-%d') as name"),
                DB::raw('SUM(value) as value')
            )
                ->groupBy('name')
                ->orderBy('name')
                ->get();
        }

        $total = $items->sum('value');

        return [
            'items' => $items->map(fn($row) => [
                'name' => $row->name,
                'value' => round($row->value, 2),
                'percentage' => $total > 0 ? round(($row->value / $total) * 100, 1) : 0,
            ])->toArray(),
            'group_by' => $groupBy,
        ];
    }
}
