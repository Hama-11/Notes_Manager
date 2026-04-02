<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StudentAverageController extends Controller
{
    public function show(Request $request, int $id)
    {
        $user = $request->user();
        if ((int) $user->id !== $id && !$user->can('view-averages')) {
            return response()->json(['message' => 'Non autorise.'], 403);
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
