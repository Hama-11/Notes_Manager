<?php

namespace App\Http\Controllers;

use App\Models\AcademicException;
use App\Models\User;
use Illuminate\Http\Request;

class AcademicExceptionController extends Controller
{
    public function index(Request $request)
    {
        $status = $request->query('status');
        $q = AcademicException::query()->with(['student:id,name,email', 'decider:id,name'])->latest();
        if (in_array($status, ['pending', 'approved', 'rejected'], true)) {
            $q->where('status', $status);
        }

        return $q->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'student_id' => ['required', 'integer', 'exists:users,id'],
            'type' => ['required', 'in:dispense,redoublement,reorientation,amenagement'],
            'reason' => ['required', 'string', 'min:5', 'max:2000'],
            'metadata' => ['nullable', 'array'],
        ]);

        User::query()->where('id', $data['student_id'])->where('role', 'student')->firstOrFail();

        $row = AcademicException::create([
            'student_id' => $data['student_id'],
            'type' => $data['type'],
            'status' => 'pending',
            'reason' => $data['reason'],
            'metadata' => $data['metadata'] ?? null,
        ]);

        $row->load(['student:id,name,email', 'decider:id,name']);

        return response()->json($row, 201);
    }

    public function update(Request $request, $academic_exception)
    {
        $row = AcademicException::query()->findOrFail((int) $academic_exception);

        $data = $request->validate([
            'status' => ['sometimes', 'in:pending,approved,rejected'],
            'decision_note' => ['nullable', 'string', 'max:2000'],
        ]);

        if (isset($data['status']) && in_array($data['status'], ['approved', 'rejected'], true)) {
            $row->decided_by = $request->user()->id;
            $row->decided_at = now();
        }

        if (array_key_exists('decision_note', $data)) {
            $row->decision_note = $data['decision_note'];
        }
        if (isset($data['status'])) {
            $row->status = $data['status'];
        }

        $row->save();
        $row->load(['student:id,name,email', 'decider:id,name']);

        if ($row->status === 'approved' && in_array($row->type, ['redoublement', 'reorientation'], true)) {
            $student = User::query()->find($row->student_id);
            if ($student) {
                if ($row->type === 'redoublement') {
                    $student->status = 'inactive';
                }
                $student->save();
            }
        }

        return $row;
    }

    public function destroy($academic_exception)
    {
        $row = AcademicException::query()->findOrFail((int) $academic_exception);
        if ($row->status !== 'pending') {
            return response()->json(['message' => 'Seules les demandes en attente peuvent etre supprimees.'], 422);
        }
        $row->delete();

        return response()->json(['message' => 'Supprime.']);
    }
}
