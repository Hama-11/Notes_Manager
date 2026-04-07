<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AcademicException extends Model
{
    protected $fillable = [
        'student_id',
        'type',
        'status',
        'reason',
        'decision_note',
        'decided_by',
        'decided_at',
        'metadata',
    ];

    protected $casts = [
        'decided_at' => 'datetime',
        'metadata' => 'array',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function decider(): BelongsTo
    {
        return $this->belongsTo(User::class, 'decided_by');
    }
}
