<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreActorRequest;
use App\Http\Requests\UpdateActorRequest;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

abstract class RoleManagementController extends Controller
{
    protected string $role;

    protected function query(): Builder
    {
        return User::query()->where('role', $this->role);
    }

    public function index()
    {
        return $this->query()->latest()->get();
    }

    public function show(int $id)
    {
        return $this->query()->findOrFail($id);
    }

    public function store(StoreActorRequest $request)
    {
        $data = $request->validated();
        $data['role'] = $this->role;
        if ($this->role === 'student') {
            if (empty($data['semester'])) {
                $data['semester'] = 'S1';
            }
        } else {
            $data['semester'] = null;
        }

        $user = User::create($data);

        return response()->json($user, 201);
    }

    public function update(UpdateActorRequest $request, int $id)
    {
        $user = $this->query()->findOrFail($id);
        $data = $request->validated();
        $data['role'] = $this->role;
        if ($this->role !== 'student') {
            $data['semester'] = null;
        } elseif (empty($data['semester'])) {
            $data['semester'] = $user->semester ?: 'S1';
        }

        if (empty($data['password'])) {
            unset($data['password']);
        }

        $user->update($data);

        return $user;
    }

    public function destroy(int $id)
    {
        $user = $this->query()->findOrFail($id);
        $user->delete();

        return response()->json(['message' => ucfirst($this->role) . ' supprimé avec succès.']);
    }
}
