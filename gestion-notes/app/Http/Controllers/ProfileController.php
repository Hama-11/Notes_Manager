<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class ProfileController extends Controller
{
    public function show(Request $request)
    {
        return $request->user();
    }

    public function update(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|max:255|unique:users,email,' . $user->id,
            'password' => 'nullable|string|min:8|confirmed',
            'phone' => 'nullable|string|max:40',
            'department' => 'nullable|string|max:120',
            'address' => 'nullable|string|max:500',
            'specialization' => 'nullable|string|max:255',
            'office_hours' => 'nullable|string|max:255',
            'bio' => 'nullable|string|max:2000',
            'profile_picture' => 'nullable|image|max:4096',
        ]);

        if ($request->hasFile('profile_picture')) {
            if (!empty($user->profile_picture) && str_starts_with($user->profile_picture, '/storage/')) {
                $oldPath = ltrim(str_replace('/storage/', '', $user->profile_picture), '/');
                if ($oldPath !== '') {
                    Storage::disk('public')->delete($oldPath);
                }
            }
            $newPath = $request->file('profile_picture')->store('profiles', 'public');
            $data['profile_picture'] = Storage::url($newPath);
        }

        if (!empty($data['password'])) {
            $user->password = Hash::make($data['password']);
        }
        unset($data['password'], $data['password_confirmation']);

        $user->fill($data);
        $user->save();

        return $user->fresh();
    }
}
