<?php

namespace App\Http\Controllers;

use App\Models\Note;
use App\Models\Module;
use App\Models\ActivityLog;
use App\Models\DirectionDecision;
use App\Models\SystemSetting;
use App\Models\User;
use App\Services\AcademicCalculationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;

class NoteController extends Controller
{
    private function logAction(Request $request, string $action, array $meta = []): void
    {
        ActivityLog::create([
            'user_id' => $request->user()->id ?? null,
            'action' => $action,
            'ip' => $request->ip(),
            'meta' => $meta,
        ]);
    }

    private function recordDecision(Request $request, Note $note, string $action, ?string $comment = null, array $meta = []): void
    {
        if (!\Illuminate\Support\Facades\Schema::hasTable('direction_decisions')) {
            return;
        }
        DirectionDecision::create([
            'decisionable_type' => Note::class,
            'decisionable_id' => $note->id,
            'action' => $action,
            'comment' => $comment,
            'decided_by' => $request->user()->id,
            'decided_at' => now(),
            'meta' => $meta,
        ]);
    }

    private function isSemesterLocked(?string $semester): bool
    {
        $s = strtoupper(trim((string) $semester));
        if ($s === '') {
            return false;
        }
        $locked = SystemSetting::getValue('locked_semesters', []);
        if (! is_array($locked)) {
            return false;
        }
        return in_array($s, array_map(fn ($x) => strtoupper(trim((string) $x)), $locked), true);
    }

    private $calc;

    public function __construct(AcademicCalculationService $calc)
    {
        $this->calc = $calc;
    }

    // GET /api/notes/students
    public function students(Request $request)
    {
        $this->authorize('create', Note::class);
        $semester = strtoupper((string) $request->query('semester', ''));
        $department = trim((string) $request->query('department', ''));
        $moduleId = (int) $request->query('module_id', 0);
        $groupClass = trim((string) $request->query('group_class', ''));
        $user = $request->user();

        $query = User::query()
            ->where('role', 'student')
            ->select(['id', 'name', 'email', 'department', 'group_class', 'semester'])
            ->orderBy('name');

        if ($moduleId > 0) {
            $module = Module::query()->findOrFail($moduleId);

            if ($user->role === 'professor' && (int) $module->teacher_id !== (int) $user->id) {
                return response()->json(['message' => 'Non autorise.'], 403);
            }

            if (!empty($module->semester)) {
                $query->where('semester', strtoupper((string) $module->semester));
            }
        }

        if (in_array($semester, ['S1', 'S2'], true)) {
            $query->where('semester', $semester);
        }

        if ($department !== '') {
            $query->where('department', $department);
        }

        if ($groupClass !== '') {
            $query->where('group_class', $groupClass);
        }

        return $query->get();
    }

    // GET /api/notes
    public function index(Request $request)
    {
        $this->authorize('viewAny', Note::class);

        $user = $request->user();
        $query = Note::with(['student', 'module']);

        if ($user->role === 'student') {
            if (Schema::hasTable('system_settings') && ! SystemSetting::bool('student_results_visible', true)) {
                return collect([]);
            }
            $query->where('student_id', $user->id)->where('status', 'publie');
        } elseif (in_array($user->role, ['professor', 'teacher'], true)) {
            $query->whereHas('module', function ($moduleQuery) use ($user) {
                $moduleQuery->where('teacher_id', $user->id);
            });
        }

        return $query->get();
    }

    // POST /api/notes
    public function store(Request $request)
    {
        $this->authorize('create', Note::class);

        $data = $request->validate([
            'student_id' => [
                'required',
                'integer',
                Rule::exists('users', 'id')->where(function ($query) {
                    $query->where('role', 'student');
                }),
            ],
            'module_id' => ['required', 'integer', 'exists:modules,id'],
            'cc' => ['nullable', 'numeric', 'min:0', 'max:20'],
            'tp' => ['nullable', 'numeric', 'min:0', 'max:20'],
            'ds' => ['nullable', 'numeric', 'min:0', 'max:20'],
            'retake_ds' => ['nullable', 'numeric', 'min:0', 'max:20'],
        ]);

        if (in_array($request->user()->role, ['professor', 'teacher'], true)) {
            $isOwner = Module::where('id', $data['module_id'])
                ->where('teacher_id', $request->user()->id)
                ->exists();

            if (!$isOwner) {
                return response()->json(['message' => 'Non autorise.'], 403);
            }
        }

        $module = Module::findOrFail($data['module_id']);
        if ($this->isSemesterLocked($module->semester)) {
            return response()->json(['message' => 'Semestre verrouille: modification des notes interdite.'], 422);
        }
        $existing = Note::query()
            ->where('student_id', $data['student_id'])
            ->where('module_id', $data['module_id'])
            ->first();

        if ($existing && $existing->locked_at !== null) {
            return response()->json(['message' => 'Cette note est verrouillee apres validation.'], 422);
        }

        $note = $existing ?: new Note();
        $note->student_id = $data['student_id'];
        $note->module_id = $data['module_id'];
        $note->cc = $data['cc'] ?? null;
        $note->tp = $data['tp'] ?? null;
        $note->ds = $data['ds'] ?? null;
        $note->retake_ds = $data['retake_ds'] ?? null;

        // Toute modification enseignant repasse en circuit de validation.
        $note->status = 'saisi';
        $note->validated_at = null;
        $note->published_at = null;
        $note->locked_at = null;
        $note->director_feedback = null;
        $note->setRelation('module', $module);
        $note->note = $this->calc->computeFinal($note);
        $note->save();
        $this->logAction($request, 'note.saved', [
            'note_id' => $note->id,
            'student_id' => $note->student_id,
            'module_id' => $note->module_id,
            'status' => $note->status,
        ]);

        return $note->fresh(['student', 'module']);
    }

    // DELETE /api/notes/{id}
    public function destroy(Request $request, $id)
    {
        $note = Note::with('module')->findOrFail($id);
        $this->authorize('delete', $note);
        $noteSemester = $note->module ? $note->module->semester : null;
        if ($this->isSemesterLocked($noteSemester)) {
            return response()->json(['message' => 'Semestre verrouille: suppression interdite.'], 422);
        }

        $deletedMeta = [
            'note_id' => $note->id,
            'student_id' => $note->student_id,
            'module_id' => $note->module_id,
        ];
        $note->delete();
        $this->logAction($request, 'note.deleted', $deletedMeta);
        return response()->json(['message' => 'Deleted']);
    }

    public function validateNote(Request $request, int $id)
    {
        if (! $request->user()->isDirector()) {
            return response()->json(['message' => 'Validation reservee au directeur des etudes.'], 403);
        }

        $note = Note::with(['student', 'module'])->findOrFail($id);
        $noteSemester = $note->module ? $note->module->semester : null;
        if ($this->isSemesterLocked($noteSemester)) {
            return response()->json(['message' => 'Semestre verrouille: validation interdite.'], 422);
        }
        if ($note->locked_at !== null) {
            return response()->json(['message' => 'Note verrouillee.'], 422);
        }
        if ($note->status !== 'saisi') {
            return response()->json([
                'message' => 'Seules les notes en statut "saisi" peuvent etre validees.',
            ], 422);
        }

        $note->status = 'valide';
        $note->validated_at = now();
        $note->director_feedback = null;
        $note->save();
        $this->logAction($request, 'note.validated', [
            'note_id' => $note->id,
            'student_id' => $note->student_id,
            'module_id' => $note->module_id,
        ]);
        $this->recordDecision($request, $note, 'validated', null, [
            'status_before' => 'saisi',
            'status_after' => 'valide',
        ]);

        return $note->fresh(['student', 'module']);
    }

    public function rejectNote(Request $request, int $id)
    {
        if (! $request->user()->isDirector()) {
            return response()->json(['message' => 'Non autorise.'], 403);
        }

        $data = $request->validate([
            'feedback' => ['required', 'string', 'min:5', 'max:2000'],
        ]);

        $note = Note::with(['student', 'module'])->findOrFail($id);
        $noteSemester = $note->module ? $note->module->semester : null;
        if ($this->isSemesterLocked($noteSemester)) {
            return response()->json(['message' => 'Semestre verrouille: demande de revision interdite.'], 422);
        }
        if ($note->locked_at !== null) {
            return response()->json(['message' => 'Note verrouillee.'], 422);
        }
        if (! in_array($note->status, ['saisi', 'valide'], true)) {
            return response()->json(['message' => 'Statut incompatible avec une demande de revision.'], 422);
        }

        $note->status = 'saisi';
        $note->validated_at = null;
        $note->published_at = null;
        $note->director_feedback = $data['feedback'];
        $note->save();
        $this->logAction($request, 'note.rejected', [
            'note_id' => $note->id,
            'student_id' => $note->student_id,
            'module_id' => $note->module_id,
            'feedback' => $data['feedback'],
        ]);
        $this->recordDecision($request, $note, 'rejected', $data['feedback'], [
            'status_after' => 'saisi',
        ]);

        return $note->fresh(['student', 'module']);
    }

    public function publish(Request $request, int $id)
    {
        if (! $request->user()->isDirector()) {
            return response()->json(['message' => 'Publication reservee au directeur des etudes.'], 403);
        }

        $note = Note::with(['student', 'module'])->findOrFail($id);
        $noteSemester = $note->module ? $note->module->semester : null;
        if ($this->isSemesterLocked($noteSemester)) {
            return response()->json(['message' => 'Semestre verrouille: publication interdite.'], 422);
        }
        if ($note->status !== 'valide') {
            return response()->json(['message' => 'La note doit etre validee avant publication.'], 422);
        }
        if ($note->validated_at === null) {
            return response()->json([
                'message' => 'Impossible de publier une note non validee.',
            ], 422);
        }

        $note->status = 'publie';
        $note->published_at = now();
        if (Schema::hasTable('system_settings') && SystemSetting::bool('lock_grades_on_publish', true)) {
            $note->locked_at = now();
        }
        $note->director_feedback = null;
        $note->save();
        $this->logAction($request, 'note.published', [
            'note_id' => $note->id,
            'student_id' => $note->student_id,
            'module_id' => $note->module_id,
            'locked_at' => $note->locked_at,
        ]);
        $this->recordDecision($request, $note, 'published', null, [
            'status_after' => 'publie',
            'locked_at' => $note->locked_at,
        ]);

        return $note->fresh(['student', 'module']);
    }

    public function history(Request $request, int $id)
    {
        $note = Note::with(['student:id,name,email', 'module:id,name,code,semester'])->findOrFail($id);
        // Visible uniquement au directeur (ou admin si besoin plus tard)
        if (! $request->user()->isDirector()) {
            return response()->json(['message' => 'Non autorise.'], 403);
        }
        if (!\Illuminate\Support\Facades\Schema::hasTable('direction_decisions')) {
            return response()->json(['items' => []]);
        }

        $items = DirectionDecision::query()
            ->where('decisionable_type', Note::class)
            ->where('decisionable_id', $note->id)
            ->with('decider:id,name,email,role')
            ->orderByDesc('id')
            ->get();

        return response()->json(['note' => $note, 'items' => $items]);
    }

    public function importCsv(Request $request)
    {
        $this->authorize('create', Note::class);
        $data = $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt'],
            'module_id' => ['nullable', 'integer', 'exists:modules,id'],
        ]);

        $path = $data['file']->getRealPath();
        $handle = fopen($path, 'r');
        if ($handle === false) {
            return response()->json(['message' => 'Fichier CSV invalide.'], 422);
        }

        $header = fgetcsv($handle) ?: [];
        $header = array_map(fn ($h) => strtolower(trim((string) $h)), $header);
        $required = ['student_id', 'module_id', 'cc', 'tp', 'ds', 'retake_ds'];
        foreach (['student_id', 'cc', 'tp', 'ds'] as $must) {
            if (! in_array($must, $header, true)) {
                fclose($handle);
                return response()->json(['message' => "Colonne requise manquante: {$must}"], 422);
            }
        }

        $idx = array_flip($header);
        $created = 0;
        $updated = 0;
        $errors = [];
        $line = 1;
        while (($row = fgetcsv($handle)) !== false) {
            $line++;
            try {
                $studentId = (int) ($row[$idx['student_id']] ?? 0);
                $moduleId = (int) ($data['module_id'] ?? ($row[$idx['module_id']] ?? 0));
                if ($studentId <= 0 || $moduleId <= 0) {
                    throw new \RuntimeException('student_id/module_id invalides');
                }

                $module = Module::query()->findOrFail($moduleId);
                if ($this->isSemesterLocked($module->semester)) {
                    throw new \RuntimeException('semestre verrouille');
                }

                if (in_array($request->user()->role, ['professor', 'teacher'], true)) {
                    $isOwner = Module::query()->where('id', $moduleId)->where('teacher_id', $request->user()->id)->exists();
                    if (! $isOwner) {
                        throw new \RuntimeException('module non autorise pour cet enseignant');
                    }
                }

                $note = Note::query()->firstOrNew([
                    'student_id' => $studentId,
                    'module_id' => $moduleId,
                ]);
                $wasExisting = $note->exists;
                if ($note->locked_at !== null) {
                    throw new \RuntimeException('note verrouillee');
                }

                $note->cc = is_numeric($row[$idx['cc']] ?? null) ? (float) $row[$idx['cc']] : null;
                $note->tp = isset($idx['tp']) && is_numeric($row[$idx['tp']] ?? null) ? (float) $row[$idx['tp']] : null;
                $note->ds = is_numeric($row[$idx['ds']] ?? null) ? (float) $row[$idx['ds']] : null;
                $note->retake_ds = isset($idx['retake_ds']) && is_numeric($row[$idx['retake_ds']] ?? null) ? (float) $row[$idx['retake_ds']] : null;
                $note->status = 'saisi';
                $note->validated_at = null;
                $note->published_at = null;
                $note->locked_at = null;
                $note->director_feedback = null;
                $note->note = $this->calc->computeFinal($note);
                $note->save();
                $wasExisting ? $updated++ : $created++;
            } catch (\Throwable $e) {
                $errors[] = ['line' => $line, 'error' => $e->getMessage()];
            }
        }
        fclose($handle);

        $this->logAction($request, 'note.import_csv', [
            'created' => $created,
            'updated' => $updated,
            'errors_count' => count($errors),
        ]);

        return response()->json([
            'message' => 'Import termine.',
            'created' => $created,
            'updated' => $updated,
            'errors' => $errors,
        ]);
    }
}
