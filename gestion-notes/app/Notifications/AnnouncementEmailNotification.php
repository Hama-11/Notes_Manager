<?php

namespace App\Notifications;

use App\Models\Announcement;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class AnnouncementEmailNotification extends Notification
{
    use Queueable;

    private Announcement $announcement;

    public function __construct(Announcement $announcement)
    {
        $this->announcement = $announcement;
    }

    public function via($notifiable): array
    {
        return ['mail'];
    }

    public function toMail($notifiable): MailMessage
    {
        $a = $this->announcement;

        return (new MailMessage)
            ->subject('[Gestion Notes] ' . (string) $a->title)
            ->greeting('Bonjour,')
            ->line((string) $a->body)
            ->line('—')
            ->line('Direction des études');
    }
}

