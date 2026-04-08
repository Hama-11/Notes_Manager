<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\EmailVerificationOtp;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    // REGISTER
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'username' => 'nullable|string|max:50|unique:users,username',
            'password' => 'required|string|min:8|confirmed',
            // Inscription publique autorisée uniquement pour étudiant/professeur.
            // Admin/directeur restent réservés aux endpoints protégés de l'espace admin.
            'role' => 'nullable|in:student,professor,teacher',
            'semester' => 'nullable|in:S1,S2',
            'cin' => 'nullable|string|max:50|unique:users,cin',
            'department' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:30',
            'birth_date' => 'nullable|date',
            'gender' => 'nullable|in:male,female',
            'address' => 'nullable|string|max:255',
            'student_id' => 'nullable|string|max:50|unique:users,student_id',
            'level' => 'nullable|string|max:20',
            'field_of_study' => 'nullable|string|max:255',
            'group_class' => 'nullable|string|max:50',
            'enrollment_date' => 'nullable|date',
            'employee_id' => 'nullable|string|max:50|unique:users,employee_id',
            'office_address' => 'nullable|string|max:255',
            'specialization' => 'nullable|string|max:255',
            'grade' => 'nullable|string|max:100',
            'office_hours' => 'nullable|string|max:255',
            'bio' => 'nullable|string|max:5000',
            'profile_picture' => 'nullable|image|max:4096',
        ]);

        $role = $validated['role'] ?? 'student';
        if ($role === 'teacher') {
            $role = 'professor';
        }

        if ($role === 'student') {
            $request->validate([
                'cin' => 'required|string|max:50',
                'department' => 'required|string|max:255',
                'phone' => 'required|string|max:30',
                'birth_date' => 'required|date',
                'gender' => 'required|in:male,female',
                'address' => 'required|string|max:255',
                'student_id' => 'required|string|max:50',
                'level' => 'required|string|max:20',
                'field_of_study' => 'required|string|max:255',
                'group_class' => 'required|string|max:50',
                'enrollment_date' => 'required|date',
            ]);
        } elseif ($role === 'professor') {
            $request->validate([
                'cin' => 'required|string|max:50',
                'department' => 'required|string|max:255',
                'phone' => 'required|string|max:30',
                'birth_date' => 'required|date',
                'gender' => 'required|in:male,female',
                'address' => 'required|string|max:255',
                'employee_id' => 'required|string|max:50',
                'specialization' => 'required|string|max:255',
                'grade' => 'required|string|max:100',
            ]);
        }

        // Best-effort: évite les erreurs SQL si certaines colonnes de profil
        // n'existent pas encore dans la base (migrations partielles).
        $data = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'role' => $role,
        ];

        if (Schema::hasColumn('users', 'username')) {
            $data['username'] = $validated['username'] ?? null;
        }

        if (Schema::hasColumn('users', 'semester')) {
            $data['semester'] = $role === 'student' ? ($validated['semester'] ?? 'S1') : null;
        }

        $optionalColumns = [
            'cin',
            'department',
            'phone',
            'birth_date',
            'gender',
            'address',
            'student_id',
            'level',
            'field_of_study',
            'group_class',
            'enrollment_date',
            'employee_id',
            'office_address',
            'specialization',
            'grade',
            'office_hours',
            'bio',
        ];
        foreach ($optionalColumns as $column) {
            if (Schema::hasColumn('users', $column) && array_key_exists($column, $validated)) {
                $data[$column] = $validated[$column];
            }
        }

        if (in_array($role, ['student', 'professor'], true) && !$request->hasFile('profile_picture')) {
            return response()->json([
                'message' => 'La photo de profil est obligatoire pour etudiant/professeur.',
            ], 422);
        }

        if ($request->hasFile('profile_picture') && Schema::hasColumn('users', 'profile_picture')) {
            $path = $request->file('profile_picture')->store('profiles', 'public');
            $data['profile_picture'] = Storage::url($path);
        }

        if (Schema::hasColumn('users', 'status')) {
            $data['status'] = 'inactive';
        }

        try {
            $user = User::create($data);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Erreur lors de la création du compte : ' . $e->getMessage(),
            ], 500);
        }

        if (!Schema::hasTable('email_verification_otps')) {
            return response()->json([
                'message' => 'Table OTP manquante. Lancez les migrations.',
            ], 500);
        }

        $otp = (string) random_int(100000, 999999);
        EmailVerificationOtp::query()->updateOrCreate(
            ['user_id' => $user->id],
            ['otp_code' => $otp, 'expires_at' => Carbon::now()->addMinutes(10)]
        );
        $user->notify(new \App\Notifications\VerifyEmailOtpNotification($otp));

        return response()->json([
            'message' => 'Inscription reussie. Verifiez votre email avec le code OTP.',
            'email' => $user->email,
            'requires_otp_verification' => true,
        ], 201);
    }

    // LOGIN
    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => 'nullable|email',
            'username' => 'nullable|string',
            'password' => 'required|string',
        ]);

        if (empty($validated['email']) && empty($validated['username'])) {
            return response()->json(['message' => 'Email ou username requis'], 422);
        }

        $user = User::query()
            ->when(!empty($validated['email']), fn ($q) => $q->where('email', $validated['email']))
            ->when(!empty($validated['username']), fn ($q) => $q->orWhere('username', $validated['username']))
            ->first();

        if (!$user) {
            if (Schema::hasTable('activity_logs')) {
                ActivityLog::query()->create([
                    'user_id' => null,
                    'action' => 'login_failed',
                    'ip' => $request->ip(),
                    'meta' => [
                        'identifier' => $validated['email'] ?? $validated['username'] ?? null,
                    ],
                ]);
            }

            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        if (Schema::hasColumn('users', 'status') && ($user->status ?? 'active') === 'inactive') {
            if (in_array($user->role, ['student', 'professor', 'teacher'], true)
                && Schema::hasColumn('users', 'email_verified_at')
                && empty($user->email_verified_at)) {
                return response()->json([
                    'message' => 'Email non verifie. Veuillez saisir le code OTP envoye.',
                    'requires_otp_verification' => true,
                    'email' => $user->email,
                ], 403);
            }

            return response()->json(['message' => 'Compte desactive. Contactez l administrateur.'], 403);
        }

        // Vérifie hash d'abord (best practice), puis fallback legacy en clair
        $passwordValid = Hash::check($validated['password'], $user->password);
        if (!$passwordValid && $user->password === $validated['password']) {
            $passwordValid = true;
            // Migration transparente vers hash lors du prochain login réussi
            $user->password = $validated['password'];
            $user->save();
        }

        if (!$passwordValid) {
            if (Schema::hasTable('activity_logs')) {
                ActivityLog::query()->create([
                    'user_id' => $user->id,
                    'action' => 'login_failed',
                    'ip' => $request->ip(),
                    'meta' => [],
                ]);
            }

            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        if (Schema::hasTable('activity_logs')) {
            ActivityLog::query()->create([
                'user_id' => $user->id,
                'action' => 'login_success',
                'ip' => $request->ip(),
                'meta' => [],
            ]);
        }

        return response()->json([
            'user' => $user,
            'token' => $token
        ]);
    }

    // LOGOUT
    public function logout(Request $request)
    {
        $request->user()->tokens()->delete();

        return response()->json(['message' => 'Logged out']);
    }

    // FORGOT PASSWORD
    public function forgotPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
        ]);

        $status = Password::sendResetLink(
            $request->only('email')
        );

        if ($status === Password::RESET_LINK_SENT) {
            return response()->json(['message' => __($status)]);
        }

        return response()->json(['message' => __($status)], 422);
    }

    // RESET PASSWORD
    public function resetPassword(Request $request)
    {
        $request->validate([
            'token' => 'required|string',
            'email' => 'required|email',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user, string $password) {
                $user->forceFill([
                    'password' => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();

                event(new PasswordReset($user));
            }
        );

        if ($status === Password::PASSWORD_RESET) {
            return response()->json(['message' => __($status)]);
        }

        return response()->json(['message' => __($status)], 422);
    }

    // VERIFY EMAIL OTP
    public function verifyEmailOtp(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email',
            'otp' => 'required|string|min:4|max:10',
        ]);

        if (!Schema::hasTable('email_verification_otps')) {
            return response()->json(['message' => 'Table OTP manquante. Lancez les migrations.'], 500);
        }

        $user = User::query()->where('email', $data['email'])->first();
        if (!$user) {
            return response()->json(['message' => 'Compte introuvable.'], 404);
        }

        $otp = EmailVerificationOtp::query()
            ->where('user_id', $user->id)
            ->where('expires_at', '>', now())
            ->latest('id')
            ->first();

        if (!$otp || (string) $otp->otp_code !== (string) $data['otp']) {
            return response()->json(['message' => 'Code OTP invalide ou expire.'], 422);
        }

        if (Schema::hasColumn('users', 'email_verified_at')) {
            $user->email_verified_at = now();
        }
        if (Schema::hasColumn('users', 'status') && ($user->status ?? null) === 'inactive') {
            $user->status = 'active';
        }
        $user->save();
        $otp->delete();

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Email verifie avec succes.',
            'user' => $user,
            'token' => $token,
        ]);
    }

    // RESEND EMAIL OTP
    public function resendEmailOtp(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email',
        ]);

        if (!Schema::hasTable('email_verification_otps')) {
            return response()->json(['message' => 'Table OTP manquante. Lancez les migrations.'], 500);
        }

        $user = User::query()->where('email', $data['email'])->first();
        if (!$user) {
            return response()->json(['message' => 'Compte introuvable.'], 404);
        }

        if (Schema::hasColumn('users', 'email_verified_at') && !empty($user->email_verified_at)) {
            return response()->json(['message' => 'Email deja verifie.']);
        }

        $otpCode = (string) random_int(100000, 999999);
        EmailVerificationOtp::query()->updateOrCreate(
            ['user_id' => $user->id],
            ['otp_code' => $otpCode, 'expires_at' => Carbon::now()->addMinutes(10)]
        );
        $user->notify(new \App\Notifications\VerifyEmailOtpNotification($otpCode));

        return response()->json(['message' => 'Nouveau code OTP envoye.']);
    }
}
