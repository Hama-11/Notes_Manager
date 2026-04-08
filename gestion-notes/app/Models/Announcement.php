<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Announcement extends Model
{
    protected $fillable = [
        'user_id',
        'title',
        'body',
        'template_key',
        'audience',
        'department_target',
        'field_of_study_target',
        'group_class_target',
        'level_target',
        'channels',
        'is_active',
        'publish_at',
        'sent_at',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'channels' => 'array',
        'publish_at' => 'datetime',
        'sent_at' => 'datetime',
    ];

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
