<?php

namespace App\Policies;

use App\Models\Module;
use App\Models\User;

class ModulePolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['professor', 'teacher', 'student', 'director'], true);
    }

    public function create(User $user): bool
    {
        return in_array($user->role, ['director', 'professor', 'teacher'], true);
    }

    public function update(User $user, Module $module): bool
    {
        if ($user->role === 'director') {
            return true;
        }

        return in_array($user->role, ['professor', 'teacher'], true)
            && (int) $module->teacher_id === (int) $user->id;
    }

    public function delete(User $user, Module $module): bool
    {
        if ($user->role === 'director') {
            return true;
        }

        return in_array($user->role, ['professor', 'teacher'], true)
            && (int) $module->teacher_id === (int) $user->id;
    }
}
