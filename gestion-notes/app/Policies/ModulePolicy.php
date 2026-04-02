<?php

namespace App\Policies;

use App\Models\Module;
use App\Models\User;

class ModulePolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['admin', 'professor', 'student'], true);
    }

    public function create(User $user): bool
    {
        return in_array($user->role, ['admin', 'professor'], true);
    }

    public function delete(User $user, Module $module): bool
    {
        return $user->role === 'admin'
            || ($user->role === 'professor' && (int) $module->teacher_id === (int) $user->id);
    }
}
