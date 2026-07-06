<?php

namespace Database\Seeders;

use App\Modules\Auth\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Super Admin
        $user = User::firstOrCreate(
            ['email' => 'admin@alquilerdirecto.com'],
            [
                'name' => 'Super Admin',
                'password' => Hash::make('pas147'),
                'phone' => '+5491100000000',
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );
        $user->assignRole('super_admin');

        // Moderator
        $user = User::firstOrCreate(
            ['email' => 'moderator@alquilerdirecto.com'],
            [
                'name' => 'Moderator User',
                'password' => Hash::make('password'),
                'phone' => '+5491100000001',
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );
        $user->assignRole('moderator');

        // Property Owner (Test)
        $user = User::firstOrCreate(
            ['email' => 'propietario@alquilerdirecto.com'],
            [
                'name' => 'Propietario de Prueba',
                'password' => Hash::make('password'),
                'phone' => '+5491100000002',
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );
        $user->assignRole('property_owner');

        // Client (Test)
        $user = User::firstOrCreate(
            ['email' => 'cliente@alquilerdirecto.com'],
            [
                'name' => 'Cliente de Prueba',
                'password' => Hash::make('password'),
                'phone' => '+5491100000003',
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );
        $user->assignRole('client');
    }
}
