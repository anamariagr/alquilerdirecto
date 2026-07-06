<?php

namespace App\Modules\Homepage\Models;

use Illuminate\Database\Eloquent\Model;

class HomepageSection extends Model
{
    protected $fillable = [
        'key',
        'name',
        'type',
        'title',
        'subtitle',
        'configuration',
        'items',
        'layout',
        'columns',
        'is_active',
        'order',
        'background_color',
        'padding_top',
        'padding_bottom',
    ];

    protected $casts = [
        'configuration' => 'array',
        'items' => 'array',
        'is_active' => 'boolean',
        'columns' => 'integer',
        'padding_top' => 'integer',
        'padding_bottom' => 'integer',
    ];

    public function scopeActive($query)
    {
        return $query->where('is_active', true)->orderBy('order');
    }

    public function getConfig(string $key, $default = null)
    {
        return $this->configuration[$key] ?? $default;
    }
}
