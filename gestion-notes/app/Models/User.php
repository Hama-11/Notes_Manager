<?php

namespace App\Models;
use App\Notifications\ResetPasswordFrontendNotification;
use Laravel\Sanctum\HasApiTokens;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Hash;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'username',
        'password',
        'role',
        'cin',
        'department',
        'semester',
        'phone',
        'birth_date',
        'gender',
        'address',
        'student_id',
        'level',
        'field_of_study',
        'group_class',
        'enrollment_date',
        'status',
        'profile_picture',
        'employee_id',
        'office_address',
        'specialization',
        'grade',
        'office_hours',
        'bio',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'birth_date' => 'date',
        'enrollment_date' => 'date',
    ];

    public function setPasswordAttribute($value): void
    {
        if (empty($value)) {
            return;
        }

        // Compatible avec anciennes versions Laravel sans cast "hashed"
        $this->attributes['password'] = Hash::needsRehash($value)
            ? Hash::make($value)
            : $value;
    }

    public function sendPasswordResetNotification($token): void
    {
        $this->notify(new ResetPasswordFrontendNotification($token));
    }

    public function isDirector(): bool
    {
        $role = strtolower(trim((string) $this->role));
        return in_array($role, ['director', 'study_director', 'directeur', 'directeur_des_etudes'], true);
    }
}
