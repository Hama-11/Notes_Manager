<?php

namespace App\Http\Controllers;

use App\Models\Note;
use App\Models\NoteClaim;
use App\Models\ActivityLog;
use App\Models\SystemSetting;
use App\Models\DirectionDecision;
use Carbon\Carbon;
use Illuminate\Http\Request;

class NoteClaimController extends Controller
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

    private function isSemesterLocked(?string $semester): bool
    {
        $s = strtoupper(trim((string) $semester));
        if ($s === '') return false;
        $locked = SystemSetting::getValue('locked_semesters', []);
        if (!is_array($locked)) return false;
        return in_array($s, array_map(fn ($x) => strtoupper(trim((string) $x)), $locked), true);
    }

    private function recordDecision(Request $request, NoteClaim $claim, string $action, ?string $comment = null, array $meta = []): void
    {
        if (!\Illuminate\Support\Facades\Schema::hasTable('direction_decisions')) {
            return;
        }
        DirectionDecision::create([
            'decisionable_type' => NoteClaim::class,
            'decisionable_id' => $claim->id,
            'action' => $action,
            'comment' => $comment,
            'decided_by' => $request->user()->id,
            'decided_at' => now(),
            'meta' => $meta,
        ]);
    }

    public function index(Request $request)
    {
        $user = $request->user();
        $query = NoteClaim::with(['note.module', 'student']);

        if ($user->role === 'student') {
            $query->where('student_id', $user->id);
        }

        return $query->latest()->get();
    }

    public function store(Request $request)
    {
        $user = $request->user();
        if ($user->role !== 'student') {
            return response()->json(['message' => 'Seuls les etudiants peuvent reclamer.'], 403);
        }

        $data = $request->validate([
            'note_id' => ['required', 'integer', 'exists:notes,id'],
            'claim_type' => ['nullable', 'in:reclamation,double_correction'],
            'message' => ['required', 'string', 'min:10', 'max:2000'],
        ]);

        $note = Note::with('module')->where('id', $data['note_id'])->where('student_id', $user->id)->firstOrFail();
        $noteSemester = $note->module ? $note->module->semester : null;
        if ($this->isSemesterLocked($noteSemester)) {
            return response()->json(['message' => 'Semestre verrouille: reclamations fermees.'], 422);
        }
        if ($note->status !== 'publie' || $note->published_at === null) {
            return response()->json(['message' => 'Reclamation possible uniquement apres publication.'], 422);
        }

        if (Carbon::parse($note->published_at)->addHours(48)->isPast()) {
            return response()->json(['message' => 'Delai de reclamation depasse (48h).'], 422);
        }

        $claimType = $data['claim_type'] ?? 'reclamation';

        $alreadyOpen = NoteClaim::query()
            ->where('note_id', $note->id)
            ->where('student_id', $user->id)
            ->where('claim_type', $claimType)
            ->where('status', 'open')
            ->exists();

        if ($alreadyOpen) {
            return response()->json([
                'message' => 'Une demande ouverte de ce type existe deja pour cette note.',
            ], 422);
        }

        $claim = NoteClaim::create([
            'note_id' => $note->id,
            'student_id' => $user->id,
            'claim_type' => $claimType,
            'message' => $data['message'],
        ]);
        $this->logAction($request, 'claim.created', [
            'claim_id' => $claim->id,
            'note_id' => $note->id,
            'claim_type' => $claimType,
        ]);

        return $claim;
    }

    public function resolve(Request $request, int $id)
    {
        if (! $request->user()->isDirector()) {
            return response()->json(['message' => 'Traitement reserve au directeur des etudes.'], 403);
        }

        $data = $request->validate([
            'status' => ['required', 'in:resolved,rejected'],
            'admin_response' => ['nullable', 'string', 'max:2000'],
        ]);

        $claim = NoteClaim::findOrFail($id);
        $note = Note::with('module')->find($claim->note_id);
        $noteSemester = ($note && $note->module) ? $note->module->semester : null;
        if ($note && $this->isSemesterLocked($noteSemester)) {
            return response()->json(['message' => 'Semestre verrouille: traitement interdit.'], 422);
        }
        $claim->update([
            'status' => $data['status'],
            'admin_response' => $data['admin_response'] ?? null,
            'resolved_at' => now(),
        ]);
        $this->logAction($request, 'claim.resolved', [
            'claim_id' => $claim->id,
            'status' => $claim->status,
            'note_id' => $claim->note_id,
        ]);
        $this->recordDecision($request, $claim, 'claim_'.$claim->status, $data['admin_response'] ?? null, [
            'note_id' => $claim->note_id,
            'status' => $claim->status,
        ]);

        return $claim;
    }

    public function history(Request $request, int $id)
    {
        if (! $request->user()->isDirector()) {
            return response()->json(['message' => 'Non autorise.'], 403);
        }

        $claim = NoteClaim::with(['student:id,name,email', 'note.module:id,name,code,semester'])->findOrFail($id);
        if (!\Illuminate\Support\Facades\Schema::hasTable('direction_decisions')) {
            return response()->json(['claim' => $claim, 'items' => []]);
        }

        $items = DirectionDecision::query()
            ->where('decisionable_type', NoteClaim::class)
            ->where('decisionable_id', $claim->id)
            ->with('decider:id,name,email,role')
            ->orderByDesc('id')
            ->get();

        return response()->json(['claim' => $claim, 'items' => $items]);
    }
}
