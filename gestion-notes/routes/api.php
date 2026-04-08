<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ModuleController;
use App\Http\Controllers\NoteController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\ProfessorController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\StudentAverageController;
use App\Http\Controllers\AcademicResultController;
use App\Http\Controllers\NoteClaimController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\StudyDirectorController;
use App\Http\Controllers\AcademicExceptionController;
use App\Http\Controllers\AnnouncementController;
use App\Http\Controllers\DirectorController;
use App\Http\Controllers\AdminSystemController;
use App\Http\Controllers\AdminActivityLogController;
use App\Http\Controllers\PlatformInfoController;


Route::get('/platform-info', [PlatformInfoController::class, 'show']);
Route::post('/login',[AuthController::class, 'login']);
Route::post('/register',[AuthController::class, 'register']);
Route::post('/verify-email-otp', [AuthController::class, 'verifyEmailOtp']);
Route::post('/resend-email-otp', [AuthController::class, 'resendEmailOtp']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);

// User routes - protected by auth middleware
Route::middleware('auth:sanctum')->group(function () {
    Route::middleware('can:manage-users')->group(function () {
        Route::get('/users', [UserController::class, 'index']);
        Route::get('/users/{id}', [UserController::class, 'show']);
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{id}', [UserController::class, 'update']);
        Route::delete('/users/{id}', [UserController::class, 'destroy']);
    });

    Route::middleware('can:manage-actors')->group(function () {
        Route::apiResource('students', StudentController::class);
        Route::apiResource('professors', ProfessorController::class);
        Route::apiResource('admins', AdminController::class);
        Route::apiResource('directors', DirectorController::class);
    });

    Route::middleware('can:manage-system')->group(function () {
        Route::get('/admin/settings', [AdminSystemController::class, 'showSettings']);
        Route::put('/admin/settings', [AdminSystemController::class, 'updateSettings']);
        Route::get('/admin/activity-logs', [AdminActivityLogController::class, 'index']);
        Route::get('/admin/roles-matrix', [AdminSystemController::class, 'rolesMatrix']);
        Route::get('/admin/maintenance-hint', [AdminSystemController::class, 'maintenanceHint']);
        Route::get('/admin/search', [AdminSystemController::class, 'globalSearch']);
    });

    Route::get('/announcements/feed', [AnnouncementController::class, 'feed']);
    Route::get('/announcements/templates', [AnnouncementController::class, 'templatesIndex']);

    Route::middleware('can:director-access')->group(function () {
        Route::get('/study-director/overview', [StudyDirectorController::class, 'overview']);
        Route::post('/study-director/validate-semester', [StudyDirectorController::class, 'validateSemester']);
        Route::get('/study-director/reports', [StudyDirectorController::class, 'reports']);
        Route::get('/study-director/reports/export.csv', [StudyDirectorController::class, 'exportReportsCsv']);
        Route::get('/study-director/students', [StudyDirectorController::class, 'studentsIndex']);
        Route::get('/study-director/students/{id}/dossier', [StudyDirectorController::class, 'dossier']);
        Route::post('/study-director/students/assign-class', [StudyDirectorController::class, 'bulkAssignClass']);
        Route::get('/study-director/professors', [StudyDirectorController::class, 'professorsList']);
        Route::apiResource('academic-exceptions', AcademicExceptionController::class)->except(['show']);
        Route::get('/announcements', [AnnouncementController::class, 'index']);
        Route::post('/announcements', [AnnouncementController::class, 'store']);
        Route::put('/announcements/{id}', [AnnouncementController::class, 'update']);
        Route::delete('/announcements/{id}', [AnnouncementController::class, 'destroy']);
    });
    
    Route::get('/modules', [ModuleController::class, 'index']);
    Route::post('/modules', [ModuleController::class, 'store']);
    Route::put('/modules/{id}', [ModuleController::class, 'update']);
    Route::delete('/modules/{id}', [ModuleController::class, 'destroy']);
    
    Route::get('/notes', [NoteController::class, 'index']);
    Route::get('/notes/students', [NoteController::class, 'students'])->middleware('can:manage-notes');
    Route::post('/notes', [NoteController::class, 'store'])->middleware('can:manage-notes');
    Route::post('/notes/import-csv', [NoteController::class, 'importCsv'])->middleware('can:manage-notes');
    Route::delete('/notes/{id}', [NoteController::class, 'destroy']);
    Route::get('/notes/{id}/history', [NoteController::class, 'history']);
    Route::middleware('can:supervise-grades')->group(function () {
        Route::post('/notes/{id}/validate', [NoteController::class, 'validateNote']);
        Route::post('/notes/{id}/publish', [NoteController::class, 'publish']);
        Route::post('/notes/{id}/reject', [NoteController::class, 'rejectNote']);
    });

    Route::get('/claims', [NoteClaimController::class, 'index']);
    Route::post('/claims', [NoteClaimController::class, 'store']);
    Route::post('/claims/{id}/resolve', [NoteClaimController::class, 'resolve']);
    Route::get('/claims/{id}/history', [NoteClaimController::class, 'history']);
    Route::get('/results/students/{studentId}/semesters/{semester}', [AcademicResultController::class, 'studentSummary']);
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::post('/profile', [ProfileController::class, 'update']);
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications/read', [NotificationController::class, 'markRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead']);
    
    Route::post('/logout', [AuthController::class, 'logout']);
});

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
}); 

Route::middleware('auth:sanctum')->get('/student/{id}/average', [StudentAverageController::class, 'show']);
