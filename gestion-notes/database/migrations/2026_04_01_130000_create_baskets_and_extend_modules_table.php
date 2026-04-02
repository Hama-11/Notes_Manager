<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('baskets', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('semester', 10);
            $table->unsignedSmallInteger('ects')->default(30);
            $table->timestamps();
        });

        Schema::table('modules', function (Blueprint $table) {
            $table->foreignId('basket_id')->nullable()->after('id')->constrained('baskets')->nullOnDelete();
            $table->decimal('cc_weight', 5, 2)->default(0.30)->after('teacher_id');
            $table->decimal('tp_weight', 5, 2)->default(0.20)->after('cc_weight');
            $table->decimal('ds_weight', 5, 2)->default(0.50)->after('tp_weight');
            $table->unsignedSmallInteger('ects')->default(6)->after('ds_weight');
        });
    }

    public function down(): void
    {
        Schema::table('modules', function (Blueprint $table) {
            $table->dropConstrainedForeignId('basket_id');
            $table->dropColumn(['cc_weight', 'tp_weight', 'ds_weight', 'ects']);
        });

        Schema::dropIfExists('baskets');
    }
};
