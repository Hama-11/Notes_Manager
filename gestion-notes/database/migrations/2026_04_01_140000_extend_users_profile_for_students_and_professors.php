<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('username')->nullable()->unique()->after('email');
            $table->date('birth_date')->nullable()->after('username');
            $table->string('gender', 20)->nullable()->after('birth_date');
            $table->string('address')->nullable()->after('gender');

            $table->string('student_id')->nullable()->unique()->after('semester');
            $table->string('level', 20)->nullable()->after('student_id');
            $table->string('field_of_study')->nullable()->after('level');
            $table->string('group_class', 50)->nullable()->after('field_of_study');

            $table->date('enrollment_date')->nullable()->after('group_class');
            $table->string('status', 20)->default('active')->after('enrollment_date');
            $table->string('profile_picture')->nullable()->after('status');

            $table->string('employee_id')->nullable()->unique()->after('profile_picture');
            $table->string('office_address')->nullable()->after('employee_id');
            $table->string('specialization')->nullable()->after('office_address');
            $table->string('grade')->nullable()->after('specialization');
            $table->string('office_hours')->nullable()->after('grade');
            $table->text('bio')->nullable()->after('office_hours');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique('users_username_unique');
            $table->dropUnique('users_student_id_unique');
            $table->dropUnique('users_employee_id_unique');
            $table->dropColumn([
                'username',
                'birth_date',
                'gender',
                'address',
                'student_id',
                'level',
                'field_of_study',
                'group_class',
                'enrollment_date',
                'status',
                'profile_picture',
                'employee_id',
                'office_address',
                'specialization',
                'grade',
                'office_hours',
                'bio',
            ]);
        });
    }
};
