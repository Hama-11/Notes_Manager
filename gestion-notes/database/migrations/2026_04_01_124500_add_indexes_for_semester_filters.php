<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $moduleIndexes = collect(DB::select("SHOW INDEX FROM modules"))->pluck('Key_name')->all();
        if (!in_array('modules_semester_teacher_idx', $moduleIndexes, true)) {
            Schema::table('modules', function (Blueprint $table) {
                $table->index(['semester', 'teacher_id'], 'modules_semester_teacher_idx');
            });
        }

        $userIndexes = collect(DB::select("SHOW INDEX FROM users"))->pluck('Key_name')->all();
        Schema::table('users', function (Blueprint $table) use ($userIndexes) {
            if (!in_array('users_role_semester_idx', $userIndexes, true)) {
                $table->index(['role', 'semester'], 'users_role_semester_idx');
            }
            if (!in_array('users_department_idx', $userIndexes, true)) {
                $table->index('department', 'users_department_idx');
            }
        });
    }

    public function down(): void
    {
        $moduleIndexes = collect(DB::select("SHOW INDEX FROM modules"))->pluck('Key_name')->all();
        if (in_array('modules_semester_teacher_idx', $moduleIndexes, true)) {
            Schema::table('modules', function (Blueprint $table) {
                $table->dropIndex('modules_semester_teacher_idx');
            });
        }

        $userIndexes = collect(DB::select("SHOW INDEX FROM users"))->pluck('Key_name')->all();
        Schema::table('users', function (Blueprint $table) use ($userIndexes) {
            if (in_array('users_role_semester_idx', $userIndexes, true)) {
                $table->dropIndex('users_role_semester_idx');
            }
            if (in_array('users_department_idx', $userIndexes, true)) {
                $table->dropIndex('users_department_idx');
            }
        });
    }
};
