<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Announcement;
use App\Models\Module;
use App\Models\Note;
use App\Models\NoteClaim;
use App\Models\UserNotificationRead;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;

class NotificationController extends Controller
{
    private function normalizeKey(string $id): string
    {
        return substr(preg_replace('/[^a-zA-Z0-9_\-:.]/', '_', $id) ?: 'n', 0, 120);
    }

    public function index(Request $request)
    {
        $user = $request->user();
        $items = [];

        if ($user->role === 'student') {
            if (Schema::hasTable('announcements')) {
                $feed = Announcement::query()
                    ->where('is_active', true)
                    ->latest()
                    ->take(5)
                    ->get();

                foreach ($feed as $ann) {
                    $visible = false;
                    if ($ann->audience === 'all') {
                        $visible = true;
                    } elseif ($ann->audience === 'students') {
                        $visible = true;
                    } elseif ($ann->audience === 'department' && $ann->department_target
                        && (string) $user->department === (string) $ann->department_target) {
                        $visible = true;
                    } elseif ($ann->audience === 'field_of_study' && $ann->field_of_study_target
                        && (string) $user->field_of_study === (string) $ann->field_of_study_target) {
                        $visible = true;
                    } elseif ($ann->audience === 'group_class' && $ann->group_class_target
                        && (string) $user->group_class === (string) $ann->group_class_target) {
                        $visible = true;
                    }

                    if ($visible) {
                        $items[] = [
                            'id' => 'ann-db-' . $ann->id,
                            'type' => 'announcement',
                            'text' => $ann->title,
                            'time' => optional($ann->created_at)->diffForHumans(),
                        ];
                    }
                }
            }

            $published = Note::query()
                ->with('module:id,name')
                ->where('student_id', $user->id)
                ->where('status', 'publie')
                ->whereNotNull('published_at')
                ->latest('published_at')
                ->take(5)
                ->get();

            foreach ($published as $note) {
                $label = optional($note->module)->name ?? 'Matiere';
                $items[] = [
                    'id' => 'note-' . $note->id,
                    'type' => 'grades_published',
                    'text' => "Note publiee : {$label}",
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
        } elseif ($user->role === 'director') {
            $pending = Note::query()->where('status', 'saisi')->count();
            if ($pending > 0) {
                $items[] = [
                    'id' => 'dir-notes-saisi',
                    'type' => 'workflow',
                    'text' => "{$pending} note(s) en attente de validation",
                    'time' => '',
                ];
            }
            $validated = Note::query()->where('status', 'valide')->count();
            if ($validated > 0) {
                $items[] = [
                    'id' => 'dir-notes-valide',
                    'type' => 'workflow',
                    'text' => "{$validated} note(s) validee(s) en attente de publication",
                    'time' => '',
                ];
            }
            $openClaims = NoteClaim::query()->where('status', 'open')->count();
            if ($openClaims > 0) {
                $items[] = [
                    'id' => 'dir-claims',
                    'type' => 'claims',
                    'text' => "{$openClaims} reclamation(s) ouverte(s)",
                    'time' => '',
                ];
            }
        } elseif (in_array($user->role, ['professor', 'teacher'], true)) {
            $moduleIds = Module::query()->where('teacher_id', $user->id)->pluck('id');
            if ($moduleIds->isNotEmpty()) {
                $pending = Note::query()
                    ->whereIn('module_id', $moduleIds)
                    ->where('status', 'saisi')
                    ->count();
                if ($pending > 0) {
                    $items[] = [
                        'id' => 'prof-pending',
                        'type' => 'workflow',
                        'text' => "{$pending} note(s) saisie(s) en attente de validation direction",
                        'time' => '',
                    ];
                }
                $openClaims = NoteClaim::query()
                    ->where('status', 'open')
                    ->whereHas('note', fn ($q) => $q->whereIn('module_id', $moduleIds))
                    ->count();
                if ($openClaims > 0) {
                    $items[] = [
                        'id' => 'prof-claims',
                        'type' => 'claims',
                        'text' => "{$openClaims} reclamation(s) sur vos modules",
                        'time' => '',
                    ];
                }
            }
        } elseif ($user->role === 'admin' && Schema::hasTable('activity_logs')) {
            $logs = ActivityLog::query()
                ->with('user:id,name')
                ->orderByDesc('id')
                ->take(6)
                ->get();

            foreach ($logs as $l) {
                $items[] = [
                    'id' => 'log-' . $l->id,
                    'type' => 'activity',
                    'text' => $l->action . (optional($l->user)->name ? ' — ' . $l->user->name : ''),
                    'time' => optional($l->created_at)->diffForHumans(),
                ];
            }
        }

        $items = collect($items)->take(12)->values()->map(function ($n) {
            $n['key'] = $this->normalizeKey((string) ($n['id'] ?? uniqid('n_', true)));
            return $n;
        })->values();

        $reads = UserNotificationRead::query()
            ->where('user_id', $user->id)
            ->whereIn('notification_key', $items->pluck('key')->all())
            ->whereNotNull('read_at')
            ->pluck('notification_key')
            ->all();
        $readMap = array_fill_keys($reads, true);

        $items = $items->map(function ($n) use ($readMap) {
            $n['is_read'] = isset($readMap[$n['key']]);
            return $n;
        })->values();

        return response()->json([
            'items' => $items,
            'unread_count' => $items->where('is_read', false)->count(),
        ]);
    }

    public function markRead(Request $request)
    {
        $data = $request->validate([
            'keys' => ['required', 'array', 'min:1'],
            'keys.*' => ['required', 'string', 'max:120'],
        ]);

        $userId = $request->user()->id;
        foreach ($data['keys'] as $key) {
            UserNotificationRead::query()->updateOrCreate(
                ['user_id' => $userId, 'notification_key' => $this->normalizeKey($key)],
                ['read_at' => now()]
            );
        }

        return response()->json(['message' => 'Notifications marquees comme lues.']);
    }

    public function markAllRead(Request $request)
    {
        $payload = $this->index($request)->getData(true);
        $keys = array_values(array_map(fn ($x) => (string) ($x['key'] ?? ''), $payload['items'] ?? []));
        if (count($keys) === 0) {
            return response()->json(['message' => 'Aucune notification a marquer.']);
        }

        foreach ($keys as $key) {
            UserNotificationRead::query()->updateOrCreate(
                ['user_id' => $request->user()->id, 'notification_key' => $this->normalizeKey($key)],
                ['read_at' => now()]
            );
        }

        return response()->json(['message' => 'Toutes les notifications ont ete marquees comme lues.']);
    }
}
