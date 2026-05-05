<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserPreferenceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'theme' => $this->theme,
            'dashboard_layout' => $this->dashboard_layout ?? ['widgets' => []],
            'default_date_range' => $this->default_date_range,
            'notifications_enabled' => $this->notifications_enabled,
            'timezone' => $this->timezone,
        ];
    }
}
