<?php

namespace App\Modules\Properties\Models;

use Illuminate\Database\Eloquent\Model;

class PropertyFavorite extends Model
{
    protected $fillable = ['user_id', 'property_id'];

    public function user()
    {
        return $this->belongsTo(\App\Modules\Auth\Models\User::class, 'user_id');
    }

    public function property()
    {
        return $this->belongsTo(Property::class);
    }
}
