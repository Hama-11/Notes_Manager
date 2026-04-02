<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Ensure default baskets exist for S1/S2
        $basketIds = [];
        foreach (['S1', 'S2'] as $semester) {
            $id = DB::table('baskets')
                ->where('semester', $semester)
                ->value('id');

            if (!$id) {
                $id = DB::table('baskets')->insertGetId([
                    'name' => "Panier {$semester}",
                    'semester' => $semester,
                    'ects' => 30,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $basketIds[$semester] = (int) $id;
        }

        // Assign missing basket_id to existing modules by semester
        DB::table('modules')
            ->whereNull('basket_id')
            ->whereIn('semester', ['S1', 'S2'])
            ->get(['id', 'semester'])
            ->each(function ($module) use ($basketIds) {
                DB::table('modules')->where('id', $module->id)->update([
                    'basket_id' => $basketIds[$module->semester],
                ]);
            });
    }

    public function down(): void
    {
        // No-op (not critical for dev)
    }
};
