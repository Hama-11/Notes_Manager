<?php

namespace App\Http\Controllers;

use App\Models\Basket;
use App\Models\Note;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;

class AcademicResultController extends Controller
{
    public function studentSummary(Request $request, int $studentId, string $semester)
    {
        $user = $request->user();
        if ($user->role === 'student' && (int) $user->id !== $studentId) {
            return response()->json(['message' => 'Non autorise.'], 403);
        }

        if ($user->role === 'student'
            && Schema::hasTable('system_settings')
            && ! SystemSetting::bool('student_results_visible', true)) {
            return response()->json(['message' => 'Les resultats ne sont pas encore accessibles.'], 403);
        }

        $semester = strtoupper($semester);
        if (!in_array($semester, ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'], true)) {
            return response()->json(['message' => 'Semestre invalide.'], 422);
        }

        $notes = Note::query()
            ->with('module.basket')
            ->where('student_id', $studentId)
            ->where('status', 'publie')
            ->whereHas('module', fn ($q) => $q->where('semester', $semester))
            ->get();

        $byBasket = $notes->groupBy(function ($n) {
            $basketId = optional(optional($n->module)->basket)->id;

            if ($basketId) {
                return (int) $basketId;
            }

            $moduleSemester = strtoupper((string) optional($n->module)->semester);
            return 'SEM_' . $moduleSemester;
        });
        $basketResults = [];
        $nonValidatedBaskets = 0;
        $sum = 0;
        $count = 0;
        $ects = 0;

        foreach ($byBasket as $basketId => $basketNotes) {
            $basket = null;
            $basketName = 'Hors panier';
            $basketEcts = 0;

            if (is_int($basketId) || ctype_digit((string) $basketId)) {
                $basket = Basket::find((int) $basketId);
                $basketName = optional($basket)->name ?? 'Hors panier';
                $basketEcts = (int) (optional($basket)->ects ?? 0);
            } else {
                $semester = str_replace('SEM_', '', (string) $basketId);
                $basket = Basket::query()->where('semester', $semester)->first();
                $basketName = optional($basket)->name ?? "Panier {$semester}";
                $basketEcts = (int) (optional($basket)->ects ?? 30);
            }

            $avg = round($basketNotes->avg('note') ?? 0, 2);
            $validated = $avg >= 8;
            if (!$validated) {
                $nonValidatedBaskets++;
            }

            $basketResults[] = [
                'basket_id' => is_numeric($basketId) ? (int) $basketId : null,
                'basket_name' => $basketName,
                'average' => $avg,
                'status' => $validated ? 'V' : 'NV',
            ];

            $sum += $basketNotes->sum('note');
            $count += $basketNotes->count();
            if ($validated) {
                $ects += $basketEcts;
            }
        }

        $generalAverage = $count > 0 ? round($sum / $count, 2) : 0;
        $yearValidated = $generalAverage >= 10 && $nonValidatedBaskets === 0;

        // Rachat rules
        $rachat = 'none';
        if ($generalAverage >= 10 && $nonValidatedBaskets > 0 && $nonValidatedBaskets <= 2) {
            $rachat = 'up_to_2_baskets';
        } elseif ($generalAverage >= 9.5 && $generalAverage < 10 && $nonValidatedBaskets === 1) {
            $rachat = 'up_to_1_basket';
        }

        // ECTS rules (S6 PFE = 30 if validated)
        if ($yearValidated) {
            $ects = 30;
            if ($semester === 'S6') {
                $pfeValidated = $notes->contains(fn ($n) => stripos((string) optional($n->module)->name, 'pfe') !== false && (float) $n->note >= 10);
                if ($pfeValidated) {
                    $ects = 30;
                }
            }
        }

        return response()->json([
            'student_id' => $studentId,
            'semester' => $semester,
            'general_average' => $generalAverage,
            'basket_results' => $basketResults,
            'non_validated_baskets' => $nonValidatedBaskets,
            'year_validated' => $yearValidated,
            'rachat' => $rachat,
            'ects' => $ects,
        ]);
    }
}
