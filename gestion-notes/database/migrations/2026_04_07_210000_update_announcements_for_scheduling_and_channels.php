<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('announcements', function (Blueprint $table) {
            if (!Schema::hasColumn('announcements', 'template_key')) {
                $table->string('template_key', 64)->nullable()->after('body');
            }
            if (!Schema::hasColumn('announcements', 'level_target')) {
                $table->string('level_target', 20)->nullable()->after('group_class_target');
            }
            if (!Schema::hasColumn('announcements', 'channels')) {
                $table->json('channels')->nullable()->after('level_target');
            }
            if (!Schema::hasColumn('announcements', 'publish_at')) {
                $table->timestamp('publish_at')->nullable()->after('is_active');
            }
            if (!Schema::hasColumn('announcements', 'sent_at')) {
                $table->timestamp('sent_at')->nullable()->after('publish_at');
            }
        });
    }

    public function down(): void
    {
        Schema::table('announcements', function (Blueprint $table) {
            if (Schema::hasColumn('announcements', 'sent_at')) {
                $table->dropColumn('sent_at');
            }
            if (Schema::hasColumn('announcements', 'publish_at')) {
                $table->dropColumn('publish_at');
            }
            if (Schema::hasColumn('announcements', 'channels')) {
                $table->dropColumn('channels');
            }
            if (Schema::hasColumn('announcements', 'level_target')) {
                $table->dropColumn('level_target');
            }
            if (Schema::hasColumn('announcements', 'template_key')) {
                $table->dropColumn('template_key');
            }
        });
    }
};

