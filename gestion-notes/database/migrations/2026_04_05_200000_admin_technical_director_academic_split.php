<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('system_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key', 64)->unique();
            $table->json('value');
            $table->timestamps();
        });

        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('action', 64);
            $table->string('ip', 45)->nullable();
            $table->json('meta')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::table('notes', function (Blueprint $table) {
            $table->timestamp('locked_at')->nullable()->after('published_at');
            $table->text('director_feedback')->nullable()->after('locked_at');
        });

        $defaults = [
            'platform_name' => 'Gestion des notes',
            'academic_year' => '2025-2026',
            'active_semesters' => ['S1', 'S2'],
            'student_results_visible' => true,
            'lock_grades_on_publish' => true,
        ];

        foreach ($defaults as $key => $value) {
            DB::table('system_settings')->insert([
                'key' => $key,
                'value' => json_encode($value),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        Schema::table('notes', function (Blueprint $table) {
            $table->dropColumn(['locked_at', 'director_feedback']);
        });

        Schema::dropIfExists('activity_logs');
        Schema::dropIfExists('system_settings');
    }
};
