<?php

namespace App\Http\Controllers;

use App\Models\Note;
use App\Models\NoteClaim;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $items = [];

        if ($user->role === 'student') {
            $published = Note::query()
                ->where('student_id', $user->id)
                ->where('status', 'publie')
                ->whereNotNull('published_at')
                ->latest('published_at')
                ->take(5)
                ->get(['id', 'module_id', 'published_at']);

            foreach ($published as $note) {
                $items[] = [
                    'id' => 'note-' . $note->id,
                    'type' => 'grades_published',
                    'text' => 'Les moyennes ont ete publiees pour une matiere.',
                    'time' => optional($note->published_at)->diffForHumans(),
                ];
            }

            $claims = NoteClaim::query()
                ->where('student_id', $user->id)
                ->whereIn('status', ['resolved', 'rejected'])
                ->latest('resolved_at')
                ->take(5)
                ->get(['id', 'claim_type', 'status', 'resolved_at']);

            foreach ($claims as $claim) {
                $isDouble = $claim->claim_type === 'double_correction';
                $accepted = $claim->status === 'resolved';
                $items[] = [
                    'id' => 'claim-' . $claim->id,
                    'type' => 'claim_update',
                    'text' => $isDouble
                        ? ($accepted
                            ? 'Votre demande de double verification a ete acceptee.'
                            : 'Votre demande de double verification a ete rejetee.')
                        : ($accepted
                            ? 'Votre reclamation a ete acceptee.'
                            : 'Votre reclamation a ete rejetee.'),
                    'time' => optional($claim->resolved_at)->diffForHumans(),
                ];
            }
        } else {
            $items[] = [
                'id' => 'ann-1',
                'type' => 'announcement',
                'text' => 'Consultez les nouvelles publications et validations de notes.',
                'time' => 'recemment',
            ];
        }

        return collect($items)->take(10)->values();
    }
}
