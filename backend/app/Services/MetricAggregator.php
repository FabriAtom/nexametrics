<?php

namespace App\Services;

use App\Models\Metric;
use Illuminate\Support\Facades\DB;

class MetricAggregator
{
    public function getOverview(string $from, string $to): array
    {
        $prevFrom = now()->parse($from)->subDays(
            now()->parse($to)->diffInDays(now()->parse($from))
        )->toDateString();
        $prevTo = now()->parse($from)->subDay()->toDateString();

        $categories = ['revenue', 'users', 'performance', 'conversion'];
        $result = [];

        foreach ($categories as $category) {
            $current = Metric::byCategory($category)
                ->byDateRange($from, $to)
                ->avg('value') ?? 0;

            $previous = Metric::byCategory($category)
                ->byDateRange($prevFrom, $prevTo)
                ->avg('value') ?? 0;

            $changePercent = $previous > 0
                ? (($current - $previous) / $previous) * 100
                : 0;

            $trend = $changePercent > 1 ? 'up' : ($changePercent < -1 ? 'down' : 'stable');

            $sparkline = $this->getSparklineSeries($category, $from, $to);

            $result[$category === 'performance' ? 'avg_response_time' : $category] = [
                'label' => match ($category) {
                    'revenue' => 'Total Revenue',
                    'users' => 'Active Users',
                    'performance' => 'Avg Response Time',
                    'conversion' => 'Conversion Rate',
                },
                'value' => round($current, 2),
                'unit' => match ($category) {
                    'revenue' => '$',
                    'performance' => 'ms',
                    'conversion' => '%',
                    default => 'count',
                },
                'change_percent' => round($changePercent, 1),
                'trend' => $trend,
                'sparkline' => $sparkline,
            ];
        }

        return $result;
    }

    public function getRevenueSeries(string $from, string $to, string $granularity): array
    {
        $format = match ($granularity) {
            'hour' => '%Y-%m-%d %H:00:00',
            'week' => '%Y-%u',
            'month' => '%Y-%m',
            default => '%Y-%m-%d',
        };

        return Metric::byCategory('revenue')
            ->byDateRange($from, $to)
            ->select(
                DB::raw("DATE_FORMAT(recorded_at, '{$format}') as date"),
                DB::raw('SUM(value) as value')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn($row) => ['date' => $row->date, 'value' => round($row->value, 2)])
            ->toArray();
    }

    public function getUserBreakdown(string $from, string $to): array
    {
        $sources = ['organic', 'paid', 'referral', 'direct'];
        $bySource = [];
        $total = 0;

        foreach ($sources as $source) {
            $value = Metric::byCategory('users')
                ->byDateRange($from, $to)
                ->bySource($source)
                ->sum('value');
            $bySource[$source] = round($value, 0);
            $total += $value;
        }

        return [
            'by_source' => array_map(fn($name) => [
                'name' => $name,
                'value' => $bySource[$name],
                'percentage' => $total > 0 ? round(($bySource[$name] / $total) * 100, 1) : 0,
            ], $sources),
            'trend' => $this->getSparklineSeries('users', $from, $to),
        ];
    }

    public function getSparklines(): array
    {
        $from = now()->subDays(7)->toDateString();
        $to = now()->toDateString();

        return [
            'revenue' => $this->getSparklineSeries('revenue', $from, $to),
            'users' => $this->getSparklineSeries('users', $from, $to),
            'conversion' => $this->getSparklineSeries('conversion', $from, $to),
            'performance' => $this->getSparklineSeries('performance', $from, $to),
        ];
    }

    private function getSparklineSeries(string $category, string $from, string $to): array
    {
        return Metric::byCategory($category)
            ->byDateRange($from, $to)
            ->select(
                DB::raw("DATE_FORMAT(recorded_at, '%Y-%m-%d') as date"),
                DB::raw('AVG(value) as value')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn($row) => ['date' => $row->date, 'value' => round($row->value, 2)])
            ->toArray();
    }
}
