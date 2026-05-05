<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ReportResource;
use App\Jobs\GenerateReport;
use App\Models\Report;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $reports = Report::where('user_id', $request->user()->id)
            ->latest()
            ->paginate(15);

        return response()->json([
            'success' => true,
            'data' => ReportResource::collection($reports)->resolve(),
            'meta' => [
                'pagination' => [
                    'current_page' => $reports->currentPage(),
                    'last_page' => $reports->lastPage(),
                    'per_page' => $reports->perPage(),
                    'total' => $reports->total(),
                    'from' => $reports->firstItem(),
                    'to' => $reports->lastItem(),
                ],
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'type' => ['required', 'in:daily,weekly,monthly,custom'],
            'format' => ['required', 'in:csv,pdf'],
            'filters' => ['required', 'array'],
            'filters.from' => ['required', 'date'],
            'filters.to' => ['required', 'date', 'after_or_equal:filters.from'],
        ]);

        $report = Report::create([
            'user_id' => $request->user()->id,
            'name' => $request->get('name'),
            'type' => $request->get('type'),
            'status' => 'pending',
            'filters' => array_merge($request->get('filters'), [
                'format' => $request->get('format'),
            ]),
        ]);

        GenerateReport::dispatch($report);

        return response()->json([
            'success' => true,
            'data' => new ReportResource($report),
            'message' => 'Report in generazione. Ricontrolla tra qualche minuto.',
        ], 201);
    }

    public function show(Request $request, Report $report): JsonResponse
    {
        $this->authorize('view', $report);

        return response()->json([
            'success' => true,
            'data' => new ReportResource($report),
        ]);
    }

    public function download(Request $request, Report $report): StreamedResponse
    {
        $this->authorize('view', $report);

        if (!$report->isDownloadable()) {
            abort(404, 'Report non disponibile per il download.');
        }

        return Storage::download(
            $report->file_path,
            basename($report->file_path),
            ['Content-Type' => 'application/octet-stream']
        );
    }

    public function destroy(Request $request, Report $report): JsonResponse
    {
        $this->authorize('delete', $report);

        if ($report->file_path) {
            Storage::delete($report->file_path);
        }

        $report->delete();

        return response()->json([
            'success' => true,
            'data' => null,
            'message' => 'Report eliminato con successo.',
        ]);
    }
}
