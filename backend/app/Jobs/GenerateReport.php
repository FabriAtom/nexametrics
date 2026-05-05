<?php

namespace App\Jobs;

use App\Models\Report;
use App\Services\ReportService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Throwable;

class GenerateReport implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $timeout = 120;

    public function __construct(private Report $report) {}

    public function handle(ReportService $service): void
    {
        $this->report->update(['status' => 'processing']);

        try {
            $filePath = $service->generate($this->report);

            $this->report->update([
                'status' => 'ready',
                'file_path' => $filePath,
                'generated_at' => now(),
                'expires_at' => now()->addDays(7),
            ]);
        } catch (Throwable $e) {
            $this->report->update([
                'status' => 'failed',
                'error_message' => $e->getMessage(),
            ]);
        }
    }
}
