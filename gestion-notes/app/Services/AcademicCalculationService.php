<?php

namespace App\Services;

use App\Models\Note;

class AcademicCalculationService
{
    public function computeFinal(Note $note): float
    {
        $module = $note->module;
        $cc = (float) ($note->cc ?? 0);
        $tp = (float) ($note->tp ?? 0);
        $ds = (float) ($note->ds ?? 0);
        $retakeDs = $note->retake_ds !== null ? (float) $note->retake_ds : null;

        $base = $cc * (float) $module->cc_weight
            + $tp * (float) $module->tp_weight
            + $ds * (float) $module->ds_weight;

        if ($retakeDs === null) {
            return round($base, 2);
        }

        $withRetake = $cc * (float) $module->cc_weight
            + $tp * (float) $module->tp_weight
            + $retakeDs * (float) $module->ds_weight;

        return round(max($base, $withRetake), 2);
    }
}
