<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\User;
use Illuminate\Support\Facades\Schema;
use Illuminate\Http\Request;

class AnnouncementController extends Controller
{
    private function templates(): array
    {
        return [
            [
                'key' => 'retard_examen',
                'label' => 'Retard examen',
                'title' => 'Retard - Examen',
                'body' => "Bonjour,\n\nL’examen prévu est retardé. Merci de rester disponible. Nous communiquerons l’horaire dès confirmation.\n\nCordialement,\nDirection des études",
            ],
            [
                'key' => 'publication_resultats',
                'label' => 'Publication résultats',
                'title' => 'Publication des résultats',
                'body' => "Bonjour,\n\nLes résultats viennent d’être publiés sur la plateforme.\n\nCordialement,\nDirection des études",
            ],
            [
                'key' => 'rappel_reclamation',
                'label' => 'Rappel réclamation (48h)',
                'title' => 'Rappel - délai de réclamation',
                'body' => "Bonjour,\n\nRappel: les réclamations sont ouvertes pendant 48h après publication.\n\nCordialement,\nDirection des études",
            ],
        ];
    }

    private function isDirector($user): bool
    {
        $role = strtolower(trim((string) $user->role));
        return in_array($role, ['director', 'study_director', 'directeur', 'directeur_des_etudes'], true);
    }

    public function templatesIndex()
    {
        return response()->json(['templates' => $this->templates()]);
    }

    public function feed(Request $request)
    {
        $user = $request->user();
        $q = Announcement::query()
            ->where('is_active', true)
            ->where(function ($w) {
                $w->whereNull('publish_at')->orWhere('publish_at', '<=', now());
            })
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
            'template_key' => ['nullable', 'string', 'max:64'],
            'audience' => ['required', 'in:all,students,professors,department,field_of_study,group_class,combined'],
            'department_target' => ['nullable', 'string', 'max:255'],
            'field_of_study_target' => ['nullable', 'string', 'max:255'],
            'group_class_target' => ['nullable', 'string', 'max:50'],
            'level_target' => ['nullable', 'string', 'max:20'],
            'channels' => ['nullable', 'array'],
            'channels.*' => ['in:in_app,email'],
            'is_active' => ['sometimes', 'boolean'],
            'publish_at' => ['nullable', 'date'],
        ]);

        $channels = $data['channels'] ?? ['in_app'];
        if (!is_array($channels) || count($channels) === 0) {
            $channels = ['in_app'];
        }

        $row = Announcement::create([
            'user_id' => $request->user()->id,
            'title' => $data['title'],
            'body' => $data['body'],
            'template_key' => $data['template_key'] ?? null,
            'audience' => $data['audience'],
            'department_target' => $data['department_target'] ?? null,
            'field_of_study_target' => $data['field_of_study_target'] ?? null,
            'group_class_target' => $data['group_class_target'] ?? null,
            'level_target' => $data['level_target'] ?? null,
            'channels' => $channels,
            'is_active' => $data['is_active'] ?? true,
            'publish_at' => isset($data['publish_at']) ? $data['publish_at'] : null,
        ]);

        $row->load('author:id,name');

        // Envoi immédiat si publish_at est absent (publication instantanée) et canal email demandé.
        $channels = is_array($row->channels) ? $row->channels : [];
        $isImmediate = $row->publish_at === null || $row->publish_at <= now();
        if ($isImmediate && in_array('email', $channels, true) && Schema::hasTable('users')) {
            // On laisse le command scheduler gérer les gros volumes (planifié).
            // Ici on envoie pour une annonce immédiate, puis on marque sent_at.
            $cmd = new \App\Console\Commands\DispatchAnnouncements();
            // Hack: on force un run ciblé via query sent_at null et publish_at null: pas prévu.
            // Donc on marque sent_at=null et publish_at=now() pour tomber dans le dispatcher.
            $row->publish_at = $row->publish_at ?? now();
            $row->sent_at = null;
            $row->save();
            \Artisan::call('announcements:dispatch');
            $row->refresh();
        }

        return response()->json($row, 201);
    }

    public function update(Request $request, int $id)
    {
        $row = Announcement::query()->findOrFail($id);

        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'body' => ['sometimes', 'string', 'max:10000'],
            'template_key' => ['nullable', 'string', 'max:64'],
            'audience' => ['sometimes', 'in:all,students,professors,department,field_of_study,group_class,combined'],
            'department_target' => ['nullable', 'string', 'max:255'],
            'field_of_study_target' => ['nullable', 'string', 'max:255'],
            'group_class_target' => ['nullable', 'string', 'max:50'],
            'level_target' => ['nullable', 'string', 'max:20'],
            'channels' => ['nullable', 'array'],
            'channels.*' => ['in:in_app,email'],
            'is_active' => ['sometimes', 'boolean'],
            'publish_at' => ['nullable', 'date'],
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
        // Director voit tout (même ciblé)
        if ($this->isDirector($user)) {
            return true;
        }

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
        if ($a->audience === 'combined' && $user->role === 'student') {
            if ($a->department_target && (string) $user->department !== (string) $a->department_target) return false;
            if ($a->field_of_study_target && (string) $user->field_of_study !== (string) $a->field_of_study_target) return false;
            if ($a->group_class_target && (string) $user->group_class !== (string) $a->group_class_target) return false;
            if ($a->level_target && (string) $user->level !== (string) $a->level_target) return false;
            return true;
        }

        return false;
    }
}
