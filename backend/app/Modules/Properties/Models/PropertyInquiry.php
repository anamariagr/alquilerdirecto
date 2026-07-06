<?php

namespace App\Modules\Properties\Models;

use Illuminate\Database\Eloquent\Model;

class PropertyInquiry extends Model
{
    protected $fillable = [
        'renter_id',
        'property_id',
        'owner_id',
        'message',
        'contact_phone',
        'status',
    ];

    public function renter()
    {
        return $this->belongsTo(\App\Modules\Auth\Models\User::class, 'renter_id');
    }

    public function owner()
    {
        return $this->belongsTo(\App\Modules\Auth\Models\User::class, 'owner_id');
    }

    public function property()
    {
        return $this->belongsTo(Property::class);
    }
}
