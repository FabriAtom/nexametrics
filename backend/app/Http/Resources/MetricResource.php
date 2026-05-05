<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MetricResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'category' => $this->category,
            'value' => (float) $this->value,
            'unit' => $this->unit,
            'recorded_at' => $this->recorded_at->toISOString(),
            'source' => $this->source,
            'metadata' => $this->metadata,
        ];
    }
}
