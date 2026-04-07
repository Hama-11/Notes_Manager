<?php

namespace App\Http\Controllers;

use App\Models\AcademicException;
use App\Models\Module;
use App\Models\Note;
use App\Models\NoteClaim;
use App\Models\SemesterValidation;
use App\Models\User;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StudyDirectorController extends Controller
{
    public function overview(Request $request)
    {
        $published = Note::query()->where('status', 'publie');

        $totalStudents = User::query()->where('role', 'student')->count();
        $publishedCount = (clone $published)->count();
        $globalAvg = round((float) (clone $published)->avg('note') ?? 0, 2);
        $openClaims = NoteClaim::query()->where('status', 'open')->count();
        $pendingExceptions = AcademicException::query()->where('status', 'pending')->count();

        $bySemester = Note::query()
            ->where('status', 'publie')
            ->join('modules', 'modules.id', '=', 'notes.module_id')
            ->selectRaw('modules.semester as semester, COUNT(*) as notes_count, AVG(notes.note) as avg_note')
            ->groupBy('modules.semester')
            ->get();

        $byDepartment = Note::query()
            ->where('notes.status', 'publie')
            ->join('users', 'users.id', '=', 'notes.student_id')
            ->where('users.role', 'student')
            ->selectRaw('COALESCE(NULLIF(users.department, ""), "Non renseigne") as department, COUNT(*) as notes_count, AVG(notes.note) as avg_note')
            ->groupBy('users.department')
            ->get();

        $byField = Note::query()
            ->where('notes.status', 'publie')
            ->join('users', 'users.id', '=', 'notes.student_id')
            ->where('users.role', 'student')
            ->selectRaw('COALESCE(NULLIF(users.field_of_study, ""), "Non renseigne") as field_of_study, COUNT(*) as notes_count, AVG(notes.note) as avg_note')
            ->groupBy('users.field_of_study')
            ->get();

        $lowModules = Note::query()
            ->where('status', 'publie')
            ->selectRaw('module_id, AVG(note) as avg_note, COUNT(*) as enrollments')
            ->groupBy('module_id')
            ->havingRaw('AVG(note) < ?', [10])
            ->orderBy('avg_note')
            ->limit(15)
            ->get()
            ->map(function ($row) {
                $mod = Module::query()->find($row->module_id);

                return [
                    'module_id' => (int) $row->module_id,
                    'name' => $mod->name ?? null,
                    'semester' => $mod->semester ?? null,
                    'avg_note' => round((float) $row->avg_note, 2),
                    'enrollments' => (int) $row->enrollments,
                ];
            });

        $studentsInDifficulty = Note::query()
            ->where('status', 'publie')
            ->selectRaw('student_id, AVG(note) as avg_note')
            ->groupBy('student_id')
            ->havingRaw('AVG(note) < ?', [10])
            ->count();

        $gradeBuckets = Note::query()
            ->where('status', 'publie')
            ->selectRaw(
                'SUM(CASE WHEN note < 10 THEN 1 ELSE 0 END) as insuffisant,' .
                'SUM(CASE WHEN note >= 10 AND note < 12 THEN 1 ELSE 0 END) as passable,' .
                'SUM(CASE WHEN note >= 12 AND note < 14 THEN 1 ELSE 0 END) as assez_bien,' .
                'SUM(CASE WHEN note >= 14 AND note < 16 THEN 1 ELSE 0 END) as bien,' .
                'SUM(CASE WHEN note >= 16 THEN 1 ELSE 0 END) as excellent'
            )
            ->first();

        $recentValidations = SemesterValidation::query()
            ->with('validator:id,name')
            ->latest()
            ->limit(8)
            ->get();

        return response()->json([
            'kpis' => [
                'total_students' => $totalStudents,
                'published_notes' => $publishedCount,
                'global_average' => $globalAvg,
                'open_claims' => $openClaims,
                'pending_exceptions' => $pendingExceptions,
                'students_in_difficulty' => $studentsInDifficulty,
            ],
            'by_semester' => $bySemester,
            'by_department' => $byDepartment,
            'by_field_of_study' => $byField,
            'low_performing_modules' => $lowModules,
            'grade_distribution' => $gradeBuckets ? [
                'insuffisant' => (int) $gradeBuckets->insuffisant,
                'passable' => (int) $gradeBuckets->passable,
                'assez_bien' => (int) $gradeBuckets->assez_bien,
                'bien' => (int) $gradeBuckets->bien,
                'excellent' => (int) $gradeBuckets->excellent,
            ] : null,
            'recent_semester_validations' => $recentValidations,
        ]);
    }

    public function validateSemester(Request $request)
    {
        $data = $request->validate([
            'semester' => ['required', 'in:S1,S2'],
            'academic_year' => ['nullable', 'string', 'max:32'],
            'department' => ['nullable', 'string', 'max:255'],
            'field_of_study' => ['nullable', 'string', 'max:255'],
            'comment' => ['nullable', 'string', 'max:2000'],
        ]);

        $row = SemesterValidation::create([
            'semester' => $data['semester'],
            'academic_year' => $data['academic_year'] ?? null,
            'department' => $data['department'] ?? null,
            'field_of_study' => $data['field_of_study'] ?? null,
            'comment' => $data['comment'] ?? null,
            'validated_by' => $request->user()->id,
        ]);

        $row->load('validator:id,name');

        return response()->json($row, 201);
    }

    public function dossier(Request $request, int $id)
    {
        $student = User::query()
            ->where('role', 'student')
            ->findOrFail($id);

        $notes = Note::query()
            ->with(['module:id,name,semester,ects'])
            ->where('student_id', $id)
            ->orderByDesc('updated_at')
            ->get();

        $claims = NoteClaim::query()
            ->with(['note.module'])
            ->where('student_id', $id)
            ->latest()
            ->limit(50)
            ->get();

        $exceptions = AcademicException::query()
            ->with('decider:id,name')
            ->where('student_id', $id)
            ->latest()
            ->get();

        return response()->json([
            'student' => $student->only([
                'id', 'name', 'email', 'department', 'semester', 'field_of_study',
                'group_class', 'level', 'student_id', 'status', 'enrollment_date',
            ]),
            'notes' => $notes,
            'claims' => $claims,
            'academic_exceptions' => $exceptions,
        ]);
    }

    public function reports(Request $request)
    {
        $semester = $request->query('semester');
        $q = Note::query()->where('status', 'publie');
        if (in_array($semester, ['S1', 'S2'], true)) {
            $q->whereHas('module', fn ($m) => $m->where('semester', $semester));
        }

        $anonymized = filter_var($request->query('anonymized', true), FILTER_VALIDATE_BOOLEAN);

        $driver = $q->getConnection()->getDriverName();
        $stdSelect = $driver === 'mysql'
            ? 'STDDEV_POP(notes.note) as std_note'
            : 'NULL as std_note';

        $moduleStats = (clone $q)
            ->selectRaw("notes.module_id, COUNT(*) as n, AVG(notes.note) as avg_note, {$stdSelect}")
            ->groupBy('notes.module_id')
            ->get()
            ->map(function ($row) {
                $mod = Module::query()->find($row->module_id);

                return [
                    'module_id' => (int) $row->module_id,
                    'module_label' => $mod ? "{$mod->name} ({$mod->semester})" : (string) $row->module_id,
                    'sample_size' => (int) $row->n,
                    'average' => round((float) $row->avg_note, 3),
                    'std_dev' => $row->std_note !== null ? round((float) $row->std_note, 3) : null,
                ];
            });

        $payload = [
            'generated_at' => now()->toIso8601String(),
            'filter' => ['semester' => $semester],
            'modules' => $moduleStats,
        ];

        if (!$anonymized) {
            $payload['per_student_averages'] = (clone $q)
                ->selectRaw('student_id, AVG(note) as avg_note, COUNT(*) as modules_count')
                ->groupBy('student_id')
                ->orderByDesc('avg_note')
                ->limit(200)
                ->get()
                ->map(fn ($r) => [
                    'student_id' => (int) $r->student_id,
                    'average' => round((float) $r->avg_note, 3),
                    'modules_count' => (int) $r->modules_count,
                ]);
        }

        return response()->json($payload);
    }

    public function studentsIndex(Request $request)
    {
        $search = trim((string) $request->query('q', ''));

        $query = User::query()
            ->where('role', 'student')
            ->select(['id', 'name', 'email', 'department', 'semester', 'field_of_study', 'group_class', 'level', 'status'])
            ->orderBy('name');

        if ($search !== '') {
            $query->where(function ($w) use ($search) {
                $w->where('name', 'like', '%' . $search . '%')
                    ->orWhere('email', 'like', '%' . $search . '%')
                    ->orWhere('student_id', 'like', '%' . $search . '%');
            });
        }

        return $query->limit(500)->get();
    }

    public function professorsList()
    {
        return User::query()
            ->whereIn('role', ['professor', 'teacher'])
            ->select(['id', 'name', 'email', 'department'])
            ->orderBy('name')
            ->get();
    }

    public function bulkAssignClass(Request $request)
    {
        $data = $request->validate([
            'student_ids' => ['required', 'array', 'min:1'],
            'student_ids.*' => ['integer', 'exists:users,id'],
            'group_class' => ['required', 'string', 'max:50'],
        ]);

        $updated = User::query()
            ->whereIn('id', $data['student_ids'])
            ->where('role', 'student')
            ->update(['group_class' => $data['group_class']]);

        return response()->json(['updated' => $updated]);
    }

    public function exportReportsCsv(Request $request): StreamedResponse
    {
        $semester = $request->query('semester');
        $q = Note::query()->where('status', 'publie');
        if (in_array($semester, ['S1', 'S2'], true)) {
            $q->whereHas('module', fn ($m) => $m->where('semester', $semester));
        }

        $rows = (clone $q)
            ->selectRaw('module_id, COUNT(*) as n, AVG(note) as avg_note')
            ->groupBy('module_id')
            ->get();

        $filename = 'rapport_modules_' . now()->format('Y-m-d_His') . '.csv';

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['module_id', 'module_nom', 'semestre', 'effectif', 'moyenne']);
            foreach ($rows as $row) {
                $mod = Module::query()->find($row->module_id);
                fputcsv($out, [
                    $row->module_id,
                    $mod->name ?? '',
                    $mod->semester ?? '',
                    $row->n,
                    round((float) $row->avg_note, 3),
                ]);
            }
            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
