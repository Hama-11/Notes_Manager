<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;

abstract class RoleUser extends User
{
    protected static string $role = '';

    protected static function booted(): void
    {
        static::addGlobalScope('role', function (Builder $builder) {
            $builder->where('role', static::$role);
        });

        static::creating(function (self $model) {
            $model->role = static::$role;
        });
    }
}
