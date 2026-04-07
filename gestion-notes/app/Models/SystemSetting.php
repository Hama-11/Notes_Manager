<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class SystemSetting extends Model
{
    protected $fillable = ['key', 'value'];

    protected $casts = [
        'value' => 'json',
    ];

    /**
     * @param  mixed  $default
     * @return mixed
     */
    public static function getValue(string $key, $default = null)
    {
        $row = Cache::remember("system_setting.{$key}", 60, function () use ($key) {
            return static::query()->where('key', $key)->first();
        });

        return $row ? $row->value : $default;
    }

    /**
     * @param  mixed  $value
     */
    public static function setValue(string $key, $value): void
    {
        static::query()->updateOrCreate(
            ['key' => $key],
            ['value' => $value]
        );
        Cache::forget("system_setting.{$key}");
    }

    public static function bool(string $key, bool $default = false): bool
    {
        $v = static::getValue($key, $default);

        return filter_var($v, FILTER_VALIDATE_BOOLEAN);
    }

    public static function string(string $key, string $default = ''): string
    {
        $v = static::getValue($key, $default);

        return is_string($v) ? $v : $default;
    }
}
