<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateActorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = (int) $this->route('id');

        return [
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => ['sometimes', 'required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($id)],
            'username' => ['nullable', 'string', 'max:50', Rule::unique('users', 'username')->ignore($id)],
            'password' => ['nullable', 'string', 'min:8'],
            'cin' => ['nullable', 'string', 'max:50', Rule::unique('users', 'cin')->ignore($id)],
            'department' => ['nullable', 'string', 'max:255'],
            'semester' => ['nullable', Rule::in(['S1', 'S2'])],
            'phone' => ['nullable', 'string', 'max:30'],
            'birth_date' => ['nullable', 'date'],
            'gender' => ['nullable', Rule::in(['male', 'female'])],
            'address' => ['nullable', 'string', 'max:255'],
            'student_id' => ['nullable', 'string', 'max:50', Rule::unique('users', 'student_id')->ignore($id)],
            'level' => ['nullable', 'string', 'max:20'],
            'field_of_study' => ['nullable', 'string', 'max:255'],
            'group_class' => ['nullable', 'string', 'max:50'],
            'enrollment_date' => ['nullable', 'date'],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
            'profile_picture' => ['nullable', 'string', 'max:255'],
            'employee_id' => ['nullable', 'string', 'max:50', Rule::unique('users', 'employee_id')->ignore($id)],
            'office_address' => ['nullable', 'string', 'max:255'],
            'specialization' => ['nullable', 'string', 'max:255'],
            'grade' => ['nullable', 'string', 'max:100'],
            'office_hours' => ['nullable', 'string', 'max:255'],
            'bio' => ['nullable', 'string', 'max:5000'],
            'role' => ['nullable', Rule::in(['admin', 'professor', 'student', 'director'])],
        ];
    }
}
