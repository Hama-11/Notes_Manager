<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class NoteClaim extends Model
{
    use HasFactory;

    protected $fillable = [
        'note_id',
        'student_id',
        'claim_type',
        'message',
        'status',
        'admin_response',
        'resolved_at',
    ];

    public function note()
    {
        return $this->belongsTo(Note::class);
    }

    public function student()
    {
        return $this->belongsTo(User::class, 'student_id');
    }
}
