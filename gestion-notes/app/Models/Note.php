<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Note extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'module_id',
        'note',
        'cc',
        'tp',
        'ds',
        'retake_ds',
        'status',
        'validated_at',
        'published_at',
        'locked_at',
        'director_feedback',
    ];

    protected $casts = [
        'validated_at' => 'datetime',
        'published_at' => 'datetime',
        'locked_at' => 'datetime',
    ];

    public function student()
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function module()
    {
        return $this->belongsTo(Module::class);
    }
}
