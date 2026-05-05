<?php

namespace Database\Seeders;

use App\Models\Metric;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class MetricSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('Seeding 10,000+ metric records...');

        $categories = [
            'revenue' => ['unit' => '$', 'min' => 500, 'max' => 15000],
            'users' => ['unit' => 'count', 'min' => 50, 'max' => 2000],
            'performance' => ['unit' => 'ms', 'min' => 30, 'max' => 350],
            'conversion' => ['unit' => '%', 'min' => 1.5, 'max' => 8.5],
        ];

        $sources = ['organic', 'paid', 'referral', 'direct', 'api'];
        $names = [
            'revenue' => ['Monthly Recurring Revenue', 'One-time Revenue', 'Subscription Revenue'],
            'users' => ['Daily Active Users', 'Monthly Active Users', 'New Registrations'],
            'performance' => ['API Response Time', 'Page Load Time', 'Database Query Time'],
            'conversion' => ['Signup Rate', 'Trial to Paid Rate', 'Landing Page CVR'],
        ];

        $records = [];
        $startDate = Carbon::now()->subYear();
        $batchSize = 500;

        // Generate data for each day of the past year
        $date = $startDate->copy();
        while ($date <= now()) {
            foreach ($categories as $category => $config) {
                // Multiple entries per day, per source
                foreach ($sources as $source) {
                    // Simulate realistic variance with seasonal trends
                    $dayOfYear = $date->dayOfYear;
                    $seasonFactor = 1 + 0.2 * sin(2 * M_PI * $dayOfYear / 365);
                    $weekendFactor = $date->isWeekend() ? 0.7 : 1.0;

                    $baseValue = rand((int)$config['min'], (int)$config['max']);
                    $value = $baseValue * $seasonFactor * $weekendFactor;

                    // Add some random spikes
                    if (rand(1, 100) === 1) {
                        $value *= rand(15, 25) / 10;
                    }

                    $nameList = $names[$category];
                    // Avoid DST ambiguous hours (e.g. 02:xx on last Sunday of March)
                    $hour = rand(3, 23);

                    $records[] = [
                        'name' => $nameList[array_rand($nameList)],
                        'category' => $category,
                        'value' => round($value, 4),
                        'unit' => $config['unit'],
                        'recorded_at' => $date->copy()->setTime($hour, rand(0, 59))->format('Y-m-d H:i:s'),
                        'source' => $source,
                        'metadata' => null,
                        'created_at' => now()->format('Y-m-d H:i:s'),
                        'updated_at' => now()->format('Y-m-d H:i:s'),
                    ];
                }
            }

            if (count($records) >= $batchSize) {
                Metric::insert($records);
                $records = [];
            }

            $date->addDay();
        }

        if (!empty($records)) {
            Metric::insert($records);
        }

        $this->command->info('Metrics seeded: ' . Metric::count() . ' records');
    }
}
