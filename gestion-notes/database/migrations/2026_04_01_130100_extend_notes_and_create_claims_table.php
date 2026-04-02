<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('notes', function (Blueprint $table) {
            $table->decimal('cc', 5, 2)->nullable()->after('note');
            $table->decimal('tp', 5, 2)->nullable()->after('cc');
            $table->decimal('ds', 5, 2)->nullable()->after('tp');
            $table->decimal('retake_ds', 5, 2)->nullable()->after('ds');
            $table->string('status', 20)->default('saisi')->after('retake_ds');
            $table->timestamp('validated_at')->nullable()->after('status');
            $table->timestamp('published_at')->nullable()->after('validated_at');
        });

        Schema::create('note_claims', function (Blueprint $table) {
            $table->id();
            $table->foreignId('note_id')->constrained('notes')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            $table->text('message');
            $table->string('status', 20)->default('open');
            $table->text('admin_response')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('note_claims');

        Schema::table('notes', function (Blueprint $table) {
            $table->dropColumn(['cc', 'tp', 'ds', 'retake_ds', 'status', 'validated_at', 'published_at']);
        });
    }
};
