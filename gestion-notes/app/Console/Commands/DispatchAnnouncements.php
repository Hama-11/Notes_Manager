<?php

namespace App\Console\Commands;

use App\Models\Announcement;
use App\Models\User;
use App\Notifications\AnnouncementEmailNotification;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Notification;

class DispatchAnnouncements extends Command
{
    protected $signature = 'announcements:dispatch {--dry-run : Ne pas envoyer, afficher seulement}';
    protected $description = 'Envoie les annonces planifiées (email) et marque sent_at.';

    public function handle(): int
    {
        if (!Schema::hasTable('announcements')) {
            $this->warn('Table announcements manquante.');
            return 0;
        }

        $rows = Announcement::query()
            ->where('is_active', true)
            ->whereNotNull('publish_at')
            ->where('publish_at', '<=', now())
            ->whereNull('sent_at')
            ->orderBy('publish_at')
            ->limit(50)
            ->get();

        $dry = (bool) $this->option('dry-run');
        $sent = 0;

        foreach ($rows as $a) {
            $channels = is_array($a->channels) ? $a->channels : [];
            if (!in_array('email', $channels, true)) {
                // Pas de canal email: on marque quand même "sent" pour éviter de reprocess.
                $a->sent_at = now();
                $a->save();
                continue;
            }

            $users = $this->resolveRecipients($a);
            $count = $users->count();

            if ($dry) {
                $this->info("Annonce #{$a->id} -> {$count} destinataire(s) (dry-run).");
            } else {
                // envoi en chunks pour éviter explosion mémoire
                User::query()
                    ->whereIn('id', $users->pluck('id')->all())
                    ->select(['id', 'email'])
                    ->chunk(200, function ($chunk) use ($a) {
                        Notification::send($chunk, new AnnouncementEmailNotification($a));
                    });

                $a->sent_at = now();
                $a->save();
                $this->info("Annonce #{$a->id} envoyée à {$count} destinataire(s).");
                $sent++;
            }
        }

        return $sent > 0 ? 0 : 0;
    }

    private function resolveRecipients(Announcement $a)
    {
        $q = User::query();

        // Optionnel: si la colonne status existe, ne notifier que les actifs
        if (Schema::hasColumn('users', 'status')) {
            $q->where('status', 'active');
        }

        if ($a->audience === 'all') {
            return $q->select(['id'])->get();
        }

        if ($a->audience === 'students') {
            return $q->where('role', 'student')->select(['id'])->get();
        }

        if ($a->audience === 'professors') {
            return $q->whereIn('role', ['professor', 'teacher'])->select(['id'])->get();
        }

        // Ciblage étudiant par champs
        $q->where('role', 'student');

        if ($a->audience === 'department' && $a->department_target) {
            $q->where('department', $a->department_target);
        } elseif ($a->audience === 'field_of_study' && $a->field_of_study_target) {
            $q->where('field_of_study', $a->field_of_study_target);
        } elseif ($a->audience === 'group_class' && $a->group_class_target) {
            $q->where('group_class', $a->group_class_target);
        } elseif ($a->audience === 'combined') {
            if ($a->department_target) $q->where('department', $a->department_target);
            if ($a->field_of_study_target) $q->where('field_of_study', $a->field_of_study_target);
            if ($a->group_class_target) $q->where('group_class', $a->group_class_target);
            if ($a->level_target) $q->where('level', $a->level_target);
        }

        return $q->select(['id'])->get();
    }
}

