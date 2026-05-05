<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\UserPreference;
use Illuminate\Database\Seeder;
// Hash::make not needed — User model has 'hashed' cast on password
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Create permissions
        $permissions = [
            'view_dashboard',
            'manage_users',
            'export_reports',
            'view_analytics',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        // Create roles with permissions
        $superAdmin = Role::firstOrCreate(['name' => 'super_admin']);
        $admin = Role::firstOrCreate(['name' => 'admin']);
        $manager = Role::firstOrCreate(['name' => 'manager']);
        $viewer = Role::firstOrCreate(['name' => 'viewer']);

        $superAdmin->syncPermissions(Permission::all());
        $admin->syncPermissions($permissions);
        $manager->syncPermissions(['view_dashboard', 'export_reports', 'view_analytics']);
        $viewer->syncPermissions(['view_dashboard', 'view_analytics']);

        // Create users
        $adminUser = User::firstOrCreate(
            ['email' => 'admin@nexametrics.io'],
            [
                'name' => 'Admin NexaMetrics',
                'password' => 'password',
                'timezone' => 'Europe/Rome',
                'is_active' => true,
            ]
        );
        $adminUser->assignRole('super_admin');
        UserPreference::firstOrCreate(['user_id' => $adminUser->id], [
            'theme' => 'system',
            'default_date_range' => '30d',
            'notifications_enabled' => true,
            'timezone' => 'Europe/Rome',
        ]);

        $managerUser = User::firstOrCreate(
            ['email' => 'manager@nexametrics.io'],
            [
                'name' => 'Marco Rossi',
                'password' => 'password',
                'timezone' => 'Europe/Rome',
                'is_active' => true,
            ]
        );
        $managerUser->assignRole('manager');

        $viewerUser = User::firstOrCreate(
            ['email' => 'viewer@nexametrics.io'],
            [
                'name' => 'Laura Bianchi',
                'password' => 'password',
                'timezone' => 'Europe/Rome',
                'is_active' => true,
            ]
        );
        $viewerUser->assignRole('viewer');

        $this->command->info('Users seeded: admin@nexametrics.io / password');
    }
}
