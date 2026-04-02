<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Basket extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'semester', 'ects'];

    public function modules()
    {
        return $this->hasMany(Module::class);
    }
}
