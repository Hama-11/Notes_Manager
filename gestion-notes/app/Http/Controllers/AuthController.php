<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;

class AuthController extends Controller
{
    // REGISTER
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'username' => 'nullable|string|max:50|unique:users,username',
            'password' => 'required|string|min:8|confirmed',
            'role' => 'nullable|in:admin,professor,student,teacher',
            'semester' => 'nullable|in:S1,S2',
            'profile_picture' => 'nullable|image|max:4096',
        ]);

        $role = $validated['role'] ?? 'student';
        if ($role === 'teacher') {
            $role = 'professor';
        }

        // Best-effort: évite les erreurs SQL si certaines colonnes de profil
        // n'existent pas encore dans la base (migrations partielles).
        $data = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'role' => $role,
        ];

        if (Schema::hasColumn('users', 'username')) {
            $data['username'] = $validated['username'] ?? null;
        }

        if (Schema::hasColumn('users', 'semester')) {
            $data['semester'] = $role === 'student' ? ($validated['semester'] ?? 'S1') : null;
        }

        if (in_array($role, ['student', 'professor'], true) && !$request->hasFile('profile_picture')) {
            return response()->json([
                'message' => 'La photo de profil est obligatoire pour etudiant/professeur.',
            ], 422);
        }

        if ($request->hasFile('profile_picture') && Schema::hasColumn('users', 'profile_picture')) {
            $path = $request->file('profile_picture')->store('profiles', 'public');
            $data['profile_picture'] = Storage::url($path);
        }

        try {
            $user = User::create($data);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Erreur lors de la création du compte : ' . $e->getMessage(),
            ], 500);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token
        ]);
    }

    // LOGIN
    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => 'nullable|email',
            'username' => 'nullable|string',
            'password' => 'required|string',
        ]);

        if (empty($validated['email']) && empty($validated['username'])) {
            return response()->json(['message' => 'Email ou username requis'], 422);
        }

        $user = User::query()
            ->when(!empty($validated['email']), fn ($q) => $q->where('email', $validated['email']))
            ->when(!empty($validated['username']), fn ($q) => $q->orWhere('username', $validated['username']))
            ->first();

        if (!$user) {
            if (Schema::hasTable('activity_logs')) {
                ActivityLog::query()->create([
                    'user_id' => null,
                    'action' => 'login_failed',
                    'ip' => $request->ip(),
                    'meta' => [
                        'identifier' => $validated['email'] ?? $validated['username'] ?? null,
                    ],
                ]);
            }

            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        if (Schema::hasColumn('users', 'status') && ($user->status ?? 'active') === 'inactive') {
            return response()->json(['message' => 'Compte desactive. Contactez l administrateur.'], 403);
        }

        // Vérifie hash d'abord (best practice), puis fallback legacy en clair
        $passwordValid = Hash::check($validated['password'], $user->password);
        if (!$passwordValid && $user->password === $validated['password']) {
            $passwordValid = true;
            // Migration transparente vers hash lors du prochain login réussi
            $user->password = $validated['password'];
            $user->save();
        }

        if (!$passwordValid) {
            if (Schema::hasTable('activity_logs')) {
                ActivityLog::query()->create([
                    'user_id' => $user->id,
                    'action' => 'login_failed',
                    'ip' => $request->ip(),
                    'meta' => [],
                ]);
            }

            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        if (Schema::hasTable('activity_logs')) {
            ActivityLog::query()->create([
                'user_id' => $user->id,
                'action' => 'login_success',
                'ip' => $request->ip(),
                'meta' => [],
            ]);
        }

        return response()->json([
            'user' => $user,
            'token' => $token
        ]);
    }

    // LOGOUT
    public function logout(Request $request)
    {
        $request->user()->tokens()->delete();

        return response()->json(['message' => 'Logged out']);
    }
}
