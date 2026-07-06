<?php

namespace App\Modules\Properties\Models;

use Illuminate\Database\Eloquent\Model;

class SavedSearch extends Model
{
    protected $fillable = ['user_id', 'name', 'filters', 'last_notified_at'];

    protected function casts(): array
    {
        return [
            'filters' => 'array',
            'last_notified_at' => 'datetime',
        ];
    }

    public function user()
    {
        return $this->belongsTo(\App\Modules\Auth\Models\User::class, 'user_id');
    }
}
