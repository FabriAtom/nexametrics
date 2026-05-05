<?php

namespace App\Services;

use App\Models\Metric;
use App\Models\Report;
use Illuminate\Support\Facades\Storage;

class ReportService
{
    public function generate(Report $report): string
    {
        $filters = $report->filters;
        $format = $filters['format'] ?? 'csv';

        $metrics = Metric::byDateRange($filters['from'], $filters['to'])
            ->when(
                !empty($filters['categories']),
                fn($q) => $q->whereIn('category', $filters['categories'])
            )
            ->orderBy('recorded_at')
            ->get();

        $filename = "reports/{$report->id}-{$report->name}.{$format}";

        if ($format === 'csv') {
            $csv = $this->buildCsv($metrics);
            Storage::put($filename, $csv);
        } else {
            $content = $this->buildTextReport($report, $metrics);
            Storage::put($filename, $content);
        }

        return $filename;
    }

    private function buildCsv($metrics): string
    {
        $lines = ["ID,Name,Category,Value,Unit,Source,Recorded At"];

        foreach ($metrics as $m) {
            $lines[] = implode(',', [
                $m->id,
                "\"{$m->name}\"",
                $m->category,
                $m->value,
                $m->unit,
                $m->source,
                $m->recorded_at->toISOString(),
            ]);
        }

        return implode("\n", $lines);
    }

    private function buildTextReport(Report $report, $metrics): string
    {
        $lines = [
            "NexaMetrics — {$report->name}",
            "Generato il: " . now()->toDateTimeString(),
            "Periodo: {$report->filters['from']} - {$report->filters['to']}",
            "Totale record: " . count($metrics),
            str_repeat('-', 60),
        ];

        foreach ($metrics as $m) {
            $lines[] = "[{$m->category}] {$m->name}: {$m->value} {$m->unit} ({$m->recorded_at->toDateString()})";
        }

        return implode("\n", $lines);
    }
}
