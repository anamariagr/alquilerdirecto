<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->foreignId('owner_id')->constrained('users')->onDelete('cascade');

            $table->enum('status', ['draft', 'pending', 'active', 'rejected', 'suspended'])->default('pending');
            $table->enum('operation', ['alquiler'])->default('alquiler');
            $table->enum('property_type', ['casa', 'departamento', 'ph', 'oficina', 'local', 'terreno', 'cochera']);

            $table->string('address');
            $table->string('city');
            $table->string('neighborhood')->nullable();
            $table->decimal('latitude', 10, 6)->nullable();
            $table->decimal('longitude', 10, 6)->nullable();

            $table->unsignedSmallInteger('rooms');
            $table->unsignedSmallInteger('bedrooms')->nullable();
            $table->unsignedSmallInteger('bathrooms');
            $table->boolean('has_kitchen')->default(true);
            $table->decimal('covered_area_m2', 8, 2)->nullable();
            $table->decimal('total_area_m2', 8, 2)->nullable();
            $table->unsignedSmallInteger('age')->nullable();

            $table->decimal('price', 12, 2);
            $table->enum('currency', ['ARS', 'USD'])->default('ARS');
            $table->decimal('expenses', 10, 2)->nullable();

            $table->json('amenities')->nullable();
            $table->json('images')->nullable();
            $table->text('description')->nullable();

            $table->timestamps();

            $table->index('status');
            $table->index('city');
            $table->index('neighborhood');
            $table->index('property_type');
            $table->index(['price', 'currency']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('properties');
    }
};
