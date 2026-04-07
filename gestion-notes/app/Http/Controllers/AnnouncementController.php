<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use Illuminate\Http\Request;

class AnnouncementController extends Controller
{
    private function isDirector($user): bool
    {
        $role = strtolower(trim((string) $user->role));
        return in_array($role, ['director', 'study_director', 'directeur', 'directeur_des_etudes'], true);
    }

    public function feed(Request $request)
    {
        $user = $request->user();
        $q = Announcement::query()
            ->where('is_active', true)
            ->with('author:id,name')
            ->latest();

        $rows = $q->get()->filter(function (Announcement $a) use ($user) {
            return $this->visibleToUser($a, $user);
        })->values();

        return $rows;
    }

    public function index(Request $request)
    {
        return Announcement::query()
            ->with('author:id,name')
            ->latest()
            ->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'body' => ['required', 'string', 'max:10000'],
            'audience' => ['required', 'in:all,students,professors,department,field_of_study,group_class'],
            'department_target' => ['nullable', 'string', 'max:255'],
            'field_of_study_target' => ['nullable', 'string', 'max:255'],
            'group_class_target' => ['nullable', 'string', 'max:50'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $row = Announcement::create([
            'user_id' => $request->user()->id,
            'title' => $data['title'],
            'body' => $data['body'],
            'audience' => $data['audience'],
            'department_target' => $data['department_target'] ?? null,
            'field_of_study_target' => $data['field_of_study_target'] ?? null,
            'group_class_target' => $data['group_class_target'] ?? null,
            'is_active' => $data['is_active'] ?? true,
        ]);

        $row->load('author:id,name');

        return response()->json($row, 201);
    }

    public function update(Request $request, int $id)
    {
        $row = Announcement::query()->findOrFail($id);

        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'body' => ['sometimes', 'string', 'max:10000'],
            'audience' => ['sometimes', 'in:all,students,professors,department,field_of_study,group_class'],
            'department_target' => ['nullable', 'string', 'max:255'],
            'field_of_study_target' => ['nullable', 'string', 'max:255'],
            'group_class_target' => ['nullable', 'string', 'max:50'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $row->update($data);
        $row->load('author:id,name');

        return $row;
    }

    public function destroy(int $id)
    {
        Announcement::query()->findOrFail($id)->delete();

        return response()->json(['message' => 'Annonce supprimee.']);
    }

    private function visibleToUser(Announcement $a, $user): bool
    {
        if ($a->audience === 'all') {
            return true;
        }
        if ($a->audience === 'students' && $user->role === 'student') {
            return true;
        }
        if ($a->audience === 'professors' && in_array($user->role, ['professor', 'teacher'], true)) {
            return true;
        }
        if ($a->audience === 'department' && $user->role === 'student'
            && $a->department_target && (string) $user->department === (string) $a->department_target) {
            return true;
        }
        if ($a->audience === 'field_of_study' && $user->role === 'student'
            && $a->field_of_study_target && (string) $user->field_of_study === (string) $a->field_of_study_target) {
            return true;
        }
        if ($a->audience === 'group_class' && $user->role === 'student'
            && $a->group_class_target && (string) $user->group_class === (string) $a->group_class_target) {
            return true;
        }

        return $this->isDirector($user);
    }
}
