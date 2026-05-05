<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserPreferenceResource;
use App\Models\UserPreference;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class SettingsController extends Controller
{
    public function updateProfile(Request $request): JsonResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:users,email,' . $request->user()->id],
            'timezone' => ['required', 'string', 'timezone:all'],
        ]);

        $request->user()->update($request->only('name', 'email', 'timezone'));

        return response()->json([
            'success' => true,
            'data' => null,
            'message' => 'Profilo aggiornato con successo',
        ]);
    }

    public function uploadAvatar(Request $request): JsonResponse
    {
        $request->validate([
            'avatar' => ['required', 'image', 'max:2048'],
        ]);

        $user = $request->user();

        if ($user->avatar) {
            Storage::disk('public')->delete($user->avatar);
        }

        $path = $request->file('avatar')->store('avatars', 'public');
        $user->update(['avatar' => Storage::url($path)]);

        return response()->json([
            'success' => true,
            'data' => ['avatar' => $user->avatar],
            'message' => 'Avatar aggiornato',
        ]);
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        if (!Hash::check($request->current_password, $request->user()->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['La password attuale non è corretta.'],
            ]);
        }

        $request->user()->update([
            'password' => Hash::make($request->password),
        ]);

        return response()->json([
            'success' => true,
            'data' => null,
            'message' => 'Password aggiornata con successo',
        ]);
    }

    public function getPreferences(Request $request): JsonResponse
    {
        $preferences = UserPreference::firstOrCreate(
            ['user_id' => $request->user()->id],
            [
                'theme' => 'system',
                'default_date_range' => '30d',
                'notifications_enabled' => true,
                'timezone' => $request->user()->timezone ?? 'UTC',
            ]
        );

        return response()->json([
            'success' => true,
            'data' => new UserPreferenceResource($preferences),
        ]);
    }

    public function updatePreferences(Request $request): JsonResponse
    {
        $request->validate([
            'theme' => ['sometimes', 'in:light,dark,system'],
            'default_date_range' => ['sometimes', 'in:today,7d,30d,90d,1y,custom'],
            'notifications_enabled' => ['sometimes', 'boolean'],
            'timezone' => ['sometimes', 'string', 'timezone:all'],
            'dashboard_layout' => ['sometimes', 'array'],
        ]);

        UserPreference::updateOrCreate(
            ['user_id' => $request->user()->id],
            $request->only([
                'theme',
                'default_date_range',
                'notifications_enabled',
                'timezone',
                'dashboard_layout',
            ])
        );

        return response()->json([
            'success' => true,
            'data' => null,
            'message' => 'Preferenze aggiornate',
        ]);
    }
}
