<?php

namespace App\Http\Controllers;

use App\Models\Module;
use App\Models\Basket;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ModuleController extends Controller
{
    // GET /api/modules
    public function index(Request $request)
    {
        $this->authorize('viewAny', Module::class);

        $user = $request->user();
        $query = Module::with('teacher');
        $semester = strtoupper((string) $request->query('semester', ''));

        if ($user->role === 'professor') {
            $query->where('teacher_id', $user->id);
        }

        if (in_array($semester, ['S1', 'S2'], true)) {
            $query->where('semester', $semester);
        }

        return $query->get();
    }

    // POST /api/modules
    public function store(Request $request)
    {
        $this->authorize('create', Module::class);

        $data = $request->validate([
            'basket_id' => ['nullable', 'integer', 'exists:baskets,id'],
            'name' => ['required', 'string', 'max:255'],
            'semester' => ['required', 'in:S1,S2'],
            'teacher_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where(function ($query) {
                    $query->whereIn('role', ['professor', 'teacher']);
                }),
            ],
        ]);

        if ($request->user()->role === 'professor') {
            $data['teacher_id'] = $request->user()->id;
        }

        if (empty($data['teacher_id'])) {
            return response()->json(['message' => 'teacher_id est obligatoire.'], 422);
        }

        return Module::create([
            'basket_id' => $data['basket_id'] ?? $this->ensureBasketForSemester($data['semester']),
            'name' => $data['name'],
            'semester' => $data['semester'],
            'teacher_id' => $data['teacher_id'],
            'cc_weight' => 0.30,
            'tp_weight' => 0.20,
            'ds_weight' => 0.50,
        ]);
    }

    private function ensureBasketForSemester(string $semester): int
    {
        $basket = Basket::query()->where('semester', $semester)->first();

        if ($basket) {
            return (int) $basket->id;
        }

        $created = Basket::query()->create([
            'name' => "Panier {$semester}",
            'semester' => $semester,
            'ects' => 30,
        ]);

        return (int) $created->id;
    }

    // PUT /api/modules/{id}
    public function update(Request $request, $id)
    {
        $module = Module::findOrFail($id);
        $this->authorize('update', $module);

        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'semester' => ['sometimes', 'in:S1,S2'],
            'teacher_id' => [
                'sometimes',
                'required',
                'integer',
                Rule::exists('users', 'id')->where(function ($query) {
                    $query->whereIn('role', ['professor', 'teacher']);
                }),
            ],
        ]);

        $module->update($data);

        return $module->fresh('teacher');
    }

    // DELETE /api/modules/{id}
    public function destroy(Request $request, $id)
    {
        $module = Module::findOrFail($id);
        $this->authorize('delete', $module);

        $module->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
