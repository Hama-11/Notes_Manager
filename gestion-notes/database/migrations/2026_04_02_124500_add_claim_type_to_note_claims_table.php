<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('note_claims', function (Blueprint $table) {
            if (!Schema::hasColumn('note_claims', 'claim_type')) {
                $table->string('claim_type', 40)->default('reclamation')->after('student_id');
                $table->index(['claim_type', 'status'], 'note_claims_type_status_idx');
            }
        });
    }

    public function down(): void
    {
        Schema::table('note_claims', function (Blueprint $table) {
            if (Schema::hasColumn('note_claims', 'claim_type')) {
                $table->dropIndex('note_claims_type_status_idx');
                $table->dropColumn('claim_type');
            }
        });
    }
};
