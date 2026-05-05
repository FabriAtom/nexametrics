<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EventResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'title' => $this->title,
            'description' => $this->description,
            'severity' => $this->severity,
            'source' => $this->source,
            'user_id' => $this->user_id,
            'metadata' => $this->metadata,
            'occurred_at' => $this->occurred_at->toISOString(),
        ];
    }
}
