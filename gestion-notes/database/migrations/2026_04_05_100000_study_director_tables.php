<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('announcements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('body');
            $table->string('audience', 32);
            $table->string('department_target')->nullable();
            $table->string('field_of_study_target')->nullable();
            $table->string('group_class_target')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('academic_exceptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            $table->string('type', 32);
            $table->string('status', 32)->default('pending');
            $table->text('reason');
            $table->text('decision_note')->nullable();
            $table->foreignId('decided_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('decided_at')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamps();
        });

        Schema::create('semester_validations', function (Blueprint $table) {
            $table->id();
            $table->string('semester', 4);
            $table->string('academic_year')->nullable();
            $table->string('department')->nullable();
            $table->string('field_of_study')->nullable();
            $table->text('comment')->nullable();
            $table->foreignId('validated_by')->constrained('users')->cascadeOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('semester_validations');
        Schema::dropIfExists('academic_exceptions');
        Schema::dropIfExists('announcements');
    }
};
