<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('direction_decisions', function (Blueprint $table) {
            $table->id();
            $table->string('decisionable_type');
            $table->unsignedBigInteger('decisionable_id');
            $table->string('action', 64);
            $table->text('comment')->nullable();
            $table->foreignId('decided_by')->constrained('users')->cascadeOnDelete();
            $table->timestamp('decided_at')->nullable();
            $table->json('meta')->nullable();
            $table->timestamps();

            $table->index(['decisionable_type', 'decisionable_id'], 'idx_decisionable');
            $table->index(['action', 'decided_at'], 'idx_action_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('direction_decisions');
    }
};
