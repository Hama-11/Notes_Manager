<?php

namespace App\Http\Controllers;

use App\Models\SystemSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class StudentAverageController extends Controller
{
    public function show(Request $request, int $id)
    {
        $user = $request->user();
        if ((int) $user->id !== $id && ! $user->can('view-averages')) {
            return response()->json(['message' => 'Non autorise.'], 403);
        }

        if ($user->role === 'student'
            && (int) $user->id === $id
            && Schema::hasTable('system_settings')
            && ! SystemSetting::bool('student_results_visible', true)) {
            return response()->json(['message' => 'Les resultats ne sont pas encore accessibles.'], 403);
        }

        $avg = DB::table('notes')
            ->where('student_id', $id)
            ->avg('note');

        return response()->json([
            'student_id' => $id,
            'average' => $avg,
        ]);
    }
}
