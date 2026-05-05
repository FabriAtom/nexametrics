<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('metrics', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->enum('category', ['revenue', 'users', 'performance', 'conversion']);
            $table->decimal('value', 12, 4);
            $table->string('unit', 20);
            $table->timestamp('recorded_at')->index();
            $table->string('source', 50);
            $table->json('metadata')->nullable();
            $table->timestamps();

            $table->index(['category', 'recorded_at']);
            $table->index(['source', 'recorded_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('metrics');
    }
};
