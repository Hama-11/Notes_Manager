<?php

namespace App\Http\Controllers;

use App\Models\SystemSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Schema;

class PlatformInfoController extends Controller
{
    /**
     * Informations publiques pour l'interface (connexion, en-tetes).
     */
    public function show(): JsonResponse
    {
        if (! Schema::hasTable('system_settings')) {
            return response()->json([
                'platform_name' => 'Gestion des notes',
                'academic_year' => null,
                'active_semesters' => ['S1', 'S2'],
            ]);
        }

        return response()->json([
            'platform_name' => SystemSetting::string('platform_name', 'Gestion des notes'),
            'academic_year' => SystemSetting::getValue('academic_year'),
            'active_semesters' => SystemSetting::getValue('active_semesters', ['S1', 'S2']) ?: ['S1', 'S2'],
        ]);
    }
}
