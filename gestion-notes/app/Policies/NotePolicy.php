<?php

namespace App\Policies;

use App\Models\Note;
use App\Models\User;

class NotePolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['professor', 'teacher', 'student', 'director'], true);
    }

    public function create(User $user): bool
    {
        return in_array($user->role, ['professor', 'teacher'], true);
    }

    public function delete(User $user, Note $note): bool
    {
        if ($note->locked_at !== null) {
            return false;
        }

        if ($user->role === 'director') {
            return true;
        }

        return in_array($user->role, ['professor', 'teacher'], true)
            && (int) optional($note->module)->teacher_id === (int) $user->id;
    }
}
