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


Route::post('/login',[AuthController::class, 'login']);
Route::post('/register',[AuthController::class, 'register']);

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
    });
    
    Route::get('/modules', [ModuleController::class, 'index']);
    Route::post('/modules', [ModuleController::class, 'store'])->middleware('can:manage-modules');
    Route::delete('/modules/{id}', [ModuleController::class, 'destroy'])->middleware('can:manage-modules');
    
    Route::get('/notes', [NoteController::class, 'index']);
    Route::get('/notes/students', [NoteController::class, 'students'])->middleware('can:manage-notes');
    Route::post('/notes', [NoteController::class, 'store'])->middleware('can:manage-notes');
    Route::delete('/notes/{id}', [NoteController::class, 'destroy'])->middleware('can:manage-notes');
    Route::post('/notes/{id}/validate', [NoteController::class, 'validateNote']);
    Route::post('/notes/{id}/publish', [NoteController::class, 'publish']);

    Route::get('/claims', [NoteClaimController::class, 'index']);
    Route::post('/claims', [NoteClaimController::class, 'store']);
    Route::post('/claims/{id}/resolve', [NoteClaimController::class, 'resolve']);
    Route::get('/results/students/{studentId}/semesters/{semester}', [AcademicResultController::class, 'studentSummary']);
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::post('/profile', [ProfileController::class, 'update']);
    Route::get('/notifications', [NotificationController::class, 'index']);
    
    Route::post('/logout', [AuthController::class, 'logout']);
});

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
}); 

Route::middleware('auth:sanctum')->get('/student/{id}/average', [StudentAverageController::class, 'show']);
