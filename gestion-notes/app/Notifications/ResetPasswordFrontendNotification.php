<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ResetPasswordFrontendNotification extends Notification
{
    use Queueable;

    private string $token;

    public function __construct(string $token)
    {
        $this->token = $token;
    }

    public function via($notifiable): array
    {
        return ['mail'];
    }

    public function toMail($notifiable): MailMessage
    {
        $frontendUrl = rtrim((string) config('app.frontend_url', 'http://localhost:5173'), '/');
        $email = urlencode((string) $notifiable->getEmailForPasswordReset());
        $resetUrl = "{$frontendUrl}/reset-password?token={$this->token}&email={$email}";

        return (new MailMessage)
            ->subject('Reinitialisation de votre mot de passe')
            ->greeting('Bonjour,')
            ->line('Vous recevez cet email car une demande de reinitialisation du mot de passe a ete effectuee pour votre compte.')
            ->action('Reinitialiser mon mot de passe', $resetUrl)
            ->line('Ce lien expirera apres 60 minutes.')
            ->line('Si vous n avez pas demande cette reinitialisation, vous pouvez ignorer cet email.');
    }
}
