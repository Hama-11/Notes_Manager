<?php

namespace App\Http\Controllers;

use App\Models\Note;
use App\Models\Module;
use App\Models\SystemSetting;
use App\Models\User;
use App\Services\AcademicCalculationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;

class NoteController extends Controller
{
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

        return $note->fresh(['student', 'module']);
    }

    // DELETE /api/notes/{id}
    public function destroy(Request $request, $id)
    {
        $note = Note::with('module')->findOrFail($id);
        $this->authorize('delete', $note);

        $note->delete();
        return response()->json(['message' => 'Deleted']);
    }

    public function validateNote(Request $request, int $id)
    {
        if ($request->user()->role !== 'director') {
            return response()->json(['message' => 'Validation reservee au directeur des etudes.'], 403);
        }

        $note = Note::with(['student', 'module'])->findOrFail($id);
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

        return $note->fresh(['student', 'module']);
    }

    public function rejectNote(Request $request, int $id)
    {
        if ($request->user()->role !== 'director') {
            return response()->json(['message' => 'Non autorise.'], 403);
        }

        $data = $request->validate([
            'feedback' => ['required', 'string', 'min:5', 'max:2000'],
        ]);

        $note = Note::with(['student', 'module'])->findOrFail($id);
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

        return $note->fresh(['student', 'module']);
    }

    public function publish(Request $request, int $id)
    {
        if ($request->user()->role !== 'director') {
            return response()->json(['message' => 'Publication reservee au directeur des etudes.'], 403);
        }

        $note = Note::with(['student', 'module'])->findOrFail($id);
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

        return $note->fresh(['student', 'module']);
    }
}
