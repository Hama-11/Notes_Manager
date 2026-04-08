<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class VerifyEmailOtpNotification extends Notification
{
    use Queueable;

    private string $otp;

    public function __construct(string $otp)
    {
        $this->otp = $otp;
    }

    public function via($notifiable): array
    {
        return ['mail'];
    }

    public function toMail($notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Code OTP de verification email')
            ->greeting('Bonjour ' . ($notifiable->name ?? '') . ',')
            ->line('Merci pour votre inscription. Utilisez ce code OTP pour verifier votre email :')
            ->line("Code OTP : {$this->otp}")
            ->line('Ce code expire dans 10 minutes.')
            ->line('Si vous n etes pas a l origine de cette demande, ignorez cet email.');
    }
}
