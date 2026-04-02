<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('cin', 50)->nullable()->unique()->after('email');
            $table->string('department')->nullable()->after('role');
            $table->string('phone', 30)->nullable()->after('department');
        });

        DB::table('users')->where('role', 'teacher')->update(['role' => 'professor']);
    }

    public function down(): void
    {
        DB::table('users')->where('role', 'professor')->update(['role' => 'teacher']);

        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique('users_cin_unique');
            $table->dropColumn(['cin', 'department', 'phone']);
        });
    }
};
