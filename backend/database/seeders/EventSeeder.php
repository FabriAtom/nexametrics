<?php

namespace Database\Seeders;

use App\Models\Event;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class EventSeeder extends Seeder
{
    public function run(): void
    {
        $events = [
            ['type' => 'deployment', 'title' => 'Deploy v2.1.0 completato', 'severity' => 'info'],
            ['type' => 'alert', 'title' => 'CPU spike rilevato su server-01', 'severity' => 'warning'],
            ['type' => 'payment', 'title' => 'Nuovo cliente enterprise acquisito', 'severity' => 'info'],
            ['type' => 'error', 'title' => 'Errore critico in modulo pagamenti', 'severity' => 'critical'],
            ['type' => 'user', 'title' => '500 nuovi utenti registrati oggi', 'severity' => 'info'],
            ['type' => 'security', 'title' => 'Tentativo di accesso non autorizzato bloccato', 'severity' => 'warning'],
            ['type' => 'performance', 'title' => 'Latenza API superiore a 500ms', 'severity' => 'warning'],
            ['type' => 'backup', 'title' => 'Backup giornaliero completato', 'severity' => 'info'],
            ['type' => 'revenue', 'title' => 'Obiettivo mensile revenue raggiunto', 'severity' => 'info'],
            ['type' => 'outage', 'title' => 'Interruzione servizio database', 'severity' => 'critical'],
        ];

        $sources = ['system', 'api', 'payment-gateway', 'user-service', 'scheduler'];

        $records = [];
        for ($i = 0; $i < 200; $i++) {
            $event = $events[array_rand($events)];
            $records[] = [
                'type' => $event['type'],
                'title' => $event['title'],
                'description' => "Dettaglio evento: " . fake()->sentence(),
                'severity' => $event['severity'],
                'source' => $sources[array_rand($sources)],
                'user_id' => null,
                'metadata' => json_encode(['server' => 'server-' . rand(1, 5)]),
                'occurred_at' => Carbon::now()->subDays(rand(0, 90))->subMinutes(rand(0, 1440)),
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        Event::insert($records);
        $this->command->info('Events seeded: ' . count($records) . ' records');
    }
}
