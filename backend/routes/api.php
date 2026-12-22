
<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ClaimController;
use App\Http\Controllers\Api\HandoverController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Middleware\EnsureAdmin;
use Illuminate\Support\Facades\Route;

// ==========================================
// 1. PUBLIC ROUTES (Tanpa Login)
// ==========================================

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Publik hanya melihat laporan yang telah diverifikasi
Route::get('/reports', [ReportController::class, 'index']);
Route::get('/reports/{report}', [ReportController::class, 'show']);


// ==========================================
// 2. AUTHENTICATED ROUTES
// Mahasiswa & Admin
// ==========================================

Route::middleware('auth:sanctum')->group(function () {

    // Profil & Sesi
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Pelaporan Barang
    Route::post('/reports', [ReportController::class, 'store']);
    Route::post('/reports/{report}/complete', [ReportController::class, 'markComplete']);
    Route::delete('/reports/{report}', [ReportController::class, 'destroy']);

    // Pengajuan & Pembatalan Klaim
    Route::get('/claims', [ClaimController::class, 'index']);
    Route::post('/claims', [ClaimController::class, 'store']);
    Route::post('/claims/{claim}/cancel', [ClaimController::class, 'cancel']);

    // Notifikasi Pengguna
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications/{notification}/read', [NotificationController::class, 'markAsRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);


    // ==========================================
    // 3. ADMIN / PENGELOLA POSKO ROUTES
    // ==========================================

    Route::middleware(EnsureAdmin::class)->group(function () {

        // Mengambil seluruh laporan untuk Dashboard Admin
        Route::get('/admin/reports', [ReportController::class, 'index']);

        // Penerimaan barang fisik
        Route::post('/reports/{report}/receive-physical', [ReportController::class, 'receivePhysical']);

        // Verifikasi laporan
        Route::post('/reports/{report}/verify', [ReportController::class, 'verify']);

        // Verifikasi klaim
        Route::post('/claims/{claim}/process', [ClaimController::class, 'process']);

        // Serah terima barang
        Route::get('/handover', [HandoverController::class, 'index']);
        Route::post('/handover', [HandoverController::class, 'store']);
    });

});
