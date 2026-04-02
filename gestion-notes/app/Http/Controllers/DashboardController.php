<?php

namespace App\Http\Controllers;

use App\Models\Module;
use App\Models\Note;
use App\Models\NoteClaim;
use App\Models\User;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function stats(Request $request)
    {
        $user = $request->user();

        if ($user->role === 'admin') {
            $totalModules = Module::count();
            $totalStudents = User::where('role', 'student')->count();
            $totalNotes = Note::count();
            $average = round((float) (Note::avg('note') ?? 0), 2);
            $openClaims = NoteClaim::where('status', 'open')->count();
            $activities = $this->adminActivities();
        } elseif ($user->role === 'professor') {
            $moduleIds = Module::where('teacher_id', $user->id)->pluck('id');
            $totalModules = $moduleIds->count();
            $totalStudents = Note::whereIn('module_id', $moduleIds)->distinct('student_id')->count('student_id');
            $totalNotes = Note::whereIn('module_id', $moduleIds)->count();
            $average = round((float) (Note::whereIn('module_id', $moduleIds)->avg('note') ?? 0), 2);
            $openClaims = NoteClaim::whereHas('note', function ($q) use ($moduleIds) {
                $q->whereIn('module_id', $moduleIds);
            })->where('status', 'open')->count();
            $activities = $this->professorActivities($moduleIds->all());
        } else {
            $totalModules = Module::where('semester', $user->semester ?? 'S1')->count();
            $totalStudents = 0;
            $totalNotes = Note::where('student_id', $user->id)->where('status', 'publie')->count();
            $average = round((float) (Note::where('student_id', $user->id)->where('status', 'publie')->avg('note') ?? 0), 2);
            $openClaims = NoteClaim::where('student_id', $user->id)->where('status', 'open')->count();
            $activities = $this->studentActivities($user->id);
        }

        return response()->json([
            'stats' => [
                'total_modules' => $totalModules,
                'total_students' => $totalStudents,
                'total_notes' => $totalNotes,
                'average' => $average,
                'open_claims' => $openClaims,
            ],
            'activities' => $activities,
        ]);
    }

    private function adminActivities(): array
    {
        $notes = Note::with('module')->latest()->limit(4)->get();
        return $notes->map(fn ($n) => [
            'text' => "Note {$n->status} - " . (optional($n->module)->name ?? "Module {$n->module_id}"),
            'time' => optional($n->updated_at)->diffForHumans(),
            'color' => $n->status === 'publie' ? '#14b8a6' : ($n->status === 'valide' ? '#4f46e5' : '#f97316'),
        ])->all();
    }

    private function professorActivities(array $moduleIds): array
    {
        $notes = Note::with('module')->whereIn('module_id', $moduleIds)->latest()->limit(4)->get();
        return $notes->map(fn ($n) => [
            'text' => "Note {$n->status} - " . (optional($n->module)->name ?? "Module {$n->module_id}"),
            'time' => optional($n->updated_at)->diffForHumans(),
            'color' => '#4f46e5',
        ])->all();
    }

    private function studentActivities(int $studentId): array
    {
        $notes = Note::with('module')->where('student_id', $studentId)->where('status', 'publie')->latest()->limit(4)->get();
        return $notes->map(fn ($n) => [
            'text' => "Resultat publie - " . (optional($n->module)->name ?? "Module {$n->module_id}"),
            'time' => optional($n->published_at ?? $n->updated_at)->diffForHumans(),
            'color' => '#14b8a6',
        ])->all();
    }
}
