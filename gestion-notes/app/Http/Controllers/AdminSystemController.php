<?php

namespace App\Http\Controllers;

use App\Models\SystemSetting;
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
}
