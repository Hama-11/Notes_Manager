<?php

namespace App\Policies;

use App\Models\Note;
use App\Models\User;

class NotePolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['admin', 'professor', 'student'], true);
    }

    public function create(User $user): bool
    {
        return in_array($user->role, ['admin', 'professor'], true);
    }

    public function delete(User $user, Note $note): bool
    {
        if ($user->role === 'admin') {
            return true;
        }

        return $user->role === 'professor'
            && (int) optional($note->module)->teacher_id === (int) $user->id;
    }
}
