<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SemesterValidation extends Model
{
    protected $fillable = [
        'semester',
        'academic_year',
        'department',
        'field_of_study',
        'comment',
        'validated_by',
    ];

    public function validator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'validated_by');
    }
}
