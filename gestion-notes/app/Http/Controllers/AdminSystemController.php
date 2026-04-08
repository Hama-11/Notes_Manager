<?php

namespace App\Http\Controllers;

use App\Models\SystemSetting;
use App\Models\User;
use App\Models\Module;
use App\Models\Note;
use App\Models\NoteClaim;
use Illuminate\Http\Request;

class AdminSystemController extends Controller
{
    public function showSettings()
    {
        $rows = SystemSetting::query()->orderBy('key')->get();

        return $rows->mapWithKeys(fn ($r) => [$r->key => $r->value]);
    }

    public function updateSettings(Request $request)
    {
        $data = $request->validate([
            'platform_name' => ['sometimes', 'string', 'max:255'],
            'academic_year' => ['sometimes', 'string', 'max:32'],
            'active_semesters' => ['sometimes', 'array'],
            'active_semesters.*' => ['string', 'in:S1,S2,S3,S4,S5,S6'],
            'student_results_visible' => ['sometimes', 'boolean'],
            'lock_grades_on_publish' => ['sometimes', 'boolean'],
            'locked_semesters' => ['sometimes', 'array'],
            'locked_semesters.*' => ['string', 'in:S1,S2,S3,S4,S5,S6'],
        ]);

        foreach ($data as $key => $value) {
            SystemSetting::setValue($key, $value);
        }

        return $this->showSettings();
    }

    public function rolesMatrix()
    {
        return response()->json([
            'roles' => ['admin', 'director', 'professor', 'student'],
            'description' => [
                'admin' => 'Systeme technique : comptes, configuration, journaux, securite.',
                'director' => 'Pilotage academique : structure, modules, validation des notes, regles.',
                'professor' => 'Saisie des notes sur ses modules.',
                'student' => 'Consultation des resultats lorsque la publication est autorisee.',
            ],
            'authorization' => 'Les habilitations sont appliquees via les policies Laravel et les gates (supervise-grades, manage-system, director-access).',
        ]);
    }

    public function maintenanceHint()
    {
        return response()->json([
            'backup' => 'Utilisez mysqldump, l\'outil WAMP, ou un package de sauvegarde Laravel sur le serveur.',
            'updates' => 'Mettez a jour les dependances Composer et NPM dans un environnement de staging avant la production.',
        ]);
    }

    public function globalSearch(Request $request)
    {
        $q = trim((string) $request->query('q', ''));
        if (mb_strlen($q) < 2) {
            return response()->json([
                'users' => [],
                'modules' => [],
                'notes' => [],
                'claims' => [],
            ]);
        }

        $like = "%{$q}%";
        $users = User::query()
            ->select(['id', 'name', 'email', 'role'])
            ->where('name', 'like', $like)
            ->orWhere('email', 'like', $like)
            ->limit(8)
            ->get();

        $modules = Module::query()
            ->select(['id', 'name', 'code', 'semester'])
            ->where('name', 'like', $like)
            ->orWhere('code', 'like', $like)
            ->limit(8)
            ->get();

        $notes = Note::query()
            ->with(['student:id,name,email', 'module:id,name,code'])
            ->whereHas('student', function ($sq) use ($like) {
                $sq->where('name', 'like', $like)->orWhere('email', 'like', $like);
            })
            ->orWhereHas('module', function ($mq) use ($like) {
                $mq->where('name', 'like', $like)->orWhere('code', 'like', $like);
            })
            ->limit(8)
            ->get();

        $claims = NoteClaim::query()
            ->with(['student:id,name,email', 'note.module:id,name,code'])
            ->where('message', 'like', $like)
            ->orWhere('status', 'like', $like)
            ->limit(8)
            ->get();

        return response()->json(compact('users', 'modules', 'notes', 'claims'));
    }
}
