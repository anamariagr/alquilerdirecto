<?php

namespace App\Modules\Homepage\Models;

use Illuminate\Database\Eloquent\Model;

class HomepageLayout extends Model
{
    protected $fillable = [
        'name',
        'is_default',
        'sections_order',
        'settings',
    ];

    protected $casts = [
        'is_default' => 'boolean',
        'sections_order' => 'array',
        'settings' => 'array',
    ];

    public static function getDefaultLayout()
    {
        return self::where('is_default', true)->first();
    }
}
