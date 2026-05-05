<?php

use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Auth routes — public
    Route::prefix('auth')->group(function () {
        Route::post('login', [AuthController::class, 'login'])
            ->middleware('throttle:5,1');
        Route::post('forgot-password', [AuthController::class, 'forgotPassword']);
        Route::post('reset-password', [AuthController::class, 'resetPassword']);
    });

    // Protected routes
    Route::middleware('auth:sanctum')->group(function () {
        // Auth
        Route::prefix('auth')->group(function () {
            Route::post('logout', [AuthController::class, 'logout']);
            Route::get('me', [AuthController::class, 'me']);
            Route::post('refresh', [AuthController::class, 'refresh']);
        });

        // Dashboard
        Route::prefix('dashboard')->group(function () {
            Route::get('overview', [DashboardController::class, 'overview']);
            Route::get('revenue', [DashboardController::class, 'revenue']);
            Route::get('users', [DashboardController::class, 'users']);
            Route::get('events', [DashboardController::class, 'events']);
            Route::get('sparklines', [DashboardController::class, 'sparklines']);
        });

        // Analytics
        Route::prefix('analytics')->group(function () {
            Route::get('metrics', [AnalyticsController::class, 'metrics']);
            Route::get('comparison', [AnalyticsController::class, 'comparison']);
            Route::get('breakdown', [AnalyticsController::class, 'breakdown']);
            Route::get('raw', [AnalyticsController::class, 'raw']);
        });

        // Reports
        Route::prefix('reports')->group(function () {
            Route::get('/', [ReportController::class, 'index']);
            Route::post('/', [ReportController::class, 'store']);
            Route::get('{report}', [ReportController::class, 'show']);
            Route::get('{report}/download', [ReportController::class, 'download']);
            Route::delete('{report}', [ReportController::class, 'destroy']);
        });

        // Users (admin only)
        Route::prefix('users')->middleware('role:admin|super_admin')->group(function () {
            Route::get('/', [UserController::class, 'index']);
            Route::post('invite', [UserController::class, 'invite']);
            Route::get('{user}', [UserController::class, 'show']);
            Route::patch('{user}', [UserController::class, 'update']);
            Route::delete('{user}', [UserController::class, 'destroy']);
        });

        // Settings
        Route::prefix('settings')->group(function () {
            Route::patch('profile', [SettingsController::class, 'updateProfile']);
            Route::post('avatar', [SettingsController::class, 'uploadAvatar']);
            Route::patch('password', [SettingsController::class, 'updatePassword']);
            Route::get('preferences', [SettingsController::class, 'getPreferences']);
            Route::patch('preferences', [SettingsController::class, 'updatePreferences']);
        });
    });

    // Health check
    Route::get('health', fn() => response()->json([
        'status' => 'ok',
        'timestamp' => now()->toISOString(),
        'version' => '1.0.0',
    ]));
});
