<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Module extends Model
{
    use HasFactory;

    protected $fillable = ['basket_id', 'name', 'semester', 'teacher_id', 'cc_weight', 'tp_weight', 'ds_weight', 'ects'];

    public function teacher()
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    public function notes()
    {
        return $this->hasMany(Note::class);
    }

    public function basket()
    {
        return $this->belongsTo(Basket::class);
    }
}
