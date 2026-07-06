<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        // Roles del sistema. property_owner y client no son excluyentes:
        // un mismo usuario puede publicar una propiedad y buscar otra para alquilar.
        $roles = [
            'super_admin' => 'Administrador total del sistema',
            'admin' => 'Administrador de plataforma',
            'moderator' => 'Moderador de contenido',
            'property_owner' => 'Propietario que publica su propiedad',
            'client' => 'Usuario que busca alquilar',
        ];

        foreach ($roles as $name => $description) {
            Role::firstOrCreate(['name' => $name, 'guard_name' => 'web']);
        }

        $permissions = [
            'users.view',
            'users.update',
            'users.manage-roles',

            'moderation.view',
            'moderation.approve',
            'moderation.reject',
            'moderation.suspend-users',

            'settings.view',
            'settings.update',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }

        $superAdmin = Role::findByName('super_admin');
        $superAdmin->givePermissionTo(Permission::all());

        $admin = Role::findByName('admin');
        $admin->givePermissionTo(Permission::whereNot('name', 'settings.advanced')->get());

        $moderator = Role::findByName('moderator');
        $moderator->givePermissionTo([
            'moderation.view',
            'moderation.approve',
            'moderation.reject',
            'moderation.suspend-users',
        ]);
    }
}
