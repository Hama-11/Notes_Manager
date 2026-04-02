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
            $table->string('semester', 10)->nullable()->after('department');
        });

        DB::table('users')
            ->where('role', 'student')
            ->whereNull('semester')
            ->update(['semester' => 'S1']);
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('semester');
        });
    }
};
