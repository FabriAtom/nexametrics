<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = User::with('roles');

        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                  ->orWhere('email', 'LIKE', "%{$search}%");
            });
        }

        if ($role = $request->get('role')) {
            $query->role($role);
        }

        if ($request->has('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        $users = $query->latest()->paginate(15);

        return response()->json([
            'success' => true,
            'data' => UserResource::collection($users)->resolve(),
            'meta' => [
                'pagination' => [
                    'current_page' => $users->currentPage(),
                    'last_page' => $users->lastPage(),
                    'per_page' => $users->perPage(),
                    'total' => $users->total(),
                    'from' => $users->firstItem(),
                    'to' => $users->lastItem(),
                ],
            ],
        ]);
    }

    public function show(User $user): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => new UserResource($user->load('roles')),
        ]);
    }

    public function invite(Request $request): JsonResponse
    {
        $request->validate([
            'email' => ['required', 'email', 'unique:users,email'],
            'role' => ['required', 'in:admin,manager,viewer'],
        ]);

        $user = User::create([
            'name' => explode('@', $request->email)[0],
            'email' => $request->email,
            'password' => Hash::make(Str::random(16)),
            'is_active' => true,
        ]);

        $user->assignRole($request->role);

        return response()->json([
            'success' => true,
            'data' => new UserResource($user),
            'message' => "Invito inviato a {$request->email}",
        ], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $request->validate([
            'role' => ['sometimes', 'in:admin,manager,viewer,super_admin'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if ($request->has('role')) {
            $user->syncRoles([$request->role]);
        }

        if ($request->has('is_active')) {
            $user->update(['is_active' => $request->boolean('is_active')]);
        }

        return response()->json([
            'success' => true,
            'data' => new UserResource($user->fresh()->load('roles')),
            'message' => 'Utente aggiornato',
        ]);
    }

    public function destroy(User $user): JsonResponse
    {
        $user->update(['is_active' => false]);
        $user->delete();

        return response()->json([
            'success' => true,
            'data' => null,
            'message' => 'Utente disattivato',
        ]);
    }
}
