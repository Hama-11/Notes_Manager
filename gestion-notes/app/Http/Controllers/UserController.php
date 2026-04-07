<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    // GET /api/users - List all users
    public function index()
    {
        $this->authorize('viewAny', User::class);
        return User::all();
    }

    // GET /api/users/{id} - Get single user
    public function show($id)
    {
        $user = User::findOrFail($id);
        $this->authorize('view', $user);
        return $user;
    }

    // POST /api/users - Create new user
    public function store(Request $request)
    {
        $this->authorize('create', User::class);

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role' => 'required|in:admin,professor,student,teacher,director',
            'semester' => 'nullable|in:S1,S2',
        ]);

        $role = $request->role === 'teacher' ? 'professor' : $request->role;

        return User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => $request->password,
            'role' => $role,
            'semester' => $role === 'student' ? ($request->semester ?? 'S1') : null,
        ]);
    }

    // PUT /api/users/{id} - Update user
    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);
        $this->authorize('update', $user);

        $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|string|email|max:255|unique:users,email,' . $id,
            'password' => 'sometimes|string|min:8',
            'role' => 'sometimes|in:admin,professor,student,teacher,director',
            'semester' => 'nullable|in:S1,S2',
            'status' => 'sometimes|in:active,inactive',
        ]);

        $payload = $request->only(['name', 'email', 'role', 'semester', 'status']);
        if (isset($payload['role']) && $payload['role'] === 'teacher') {
            $payload['role'] = 'professor';
        }
        if (isset($payload['role']) && $payload['role'] !== 'student') {
            $payload['semester'] = null;
        }

        $user->update($payload);

        if ($request->has('password')) {
            $user->update(['password' => $request->password]);
        }

        return $user;
    }

    // DELETE /api/users/{id} - Delete user
    public function destroy($id)
    {
        $user = User::findOrFail($id);
        $this->authorize('delete', $user);
        $user->delete();
        return response()->json(['message' => 'User deleted successfully']);
    }
}
