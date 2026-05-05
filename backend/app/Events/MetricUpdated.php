<?php

namespace App\Events;

use App\Models\Event;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class MetricUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        private Event $event,
        private int $userId
    ) {}

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel("dashboard.{$this->userId}"),
        ];
    }

    public function broadcastAs(): string
    {
        return 'MetricUpdated';
    }

    public function broadcastWith(): array
    {
        return [
            'id' => $this->event->id,
            'type' => $this->event->type,
            'title' => $this->event->title,
            'description' => $this->event->description,
            'severity' => $this->event->severity,
            'source' => $this->event->source,
            'user_id' => $this->event->user_id,
            'metadata' => $this->event->metadata,
            'occurred_at' => $this->event->occurred_at->toISOString(),
        ];
    }
}
