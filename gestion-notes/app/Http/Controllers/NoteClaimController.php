<?php

namespace App\Http\Controllers;

use App\Models\Note;
use App\Models\NoteClaim;
use Carbon\Carbon;
use Illuminate\Http\Request;

class NoteClaimController extends Controller
{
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

        $note = Note::where('id', $data['note_id'])->where('student_id', $user->id)->firstOrFail();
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

        return NoteClaim::create([
            'note_id' => $note->id,
            'student_id' => $user->id,
            'claim_type' => $claimType,
            'message' => $data['message'],
        ]);
    }

    public function resolve(Request $request, int $id)
    {
        if ($request->user()->role !== 'director') {
            return response()->json(['message' => 'Traitement reserve au directeur des etudes.'], 403);
        }

        $data = $request->validate([
            'status' => ['required', 'in:resolved,rejected'],
            'admin_response' => ['nullable', 'string', 'max:2000'],
        ]);

        $claim = NoteClaim::findOrFail($id);
        $claim->update([
            'status' => $data['status'],
            'admin_response' => $data['admin_response'] ?? null,
            'resolved_at' => now(),
        ]);

        return $claim;
    }
}
