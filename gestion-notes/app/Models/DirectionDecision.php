<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DirectionDecision extends Model
{
    protected $fillable = [
        'decisionable_type',
        'decisionable_id',
        'action',
        'comment',
        'decided_by',
        'decided_at',
        'meta',
    ];

    protected $casts = [
        'decided_at' => 'datetime',
        'meta' => 'array',
    ];

    public function decisionable(): MorphTo
    {
        return $this->morphTo();
    }

    public function decider(): BelongsTo
    {
        return $this->belongsTo(User::class, 'decided_by');
    }
}
