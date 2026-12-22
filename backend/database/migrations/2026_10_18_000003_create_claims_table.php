<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('claims', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->onDelete('cascade');
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->text('alasan');
            $table->text('jawaban_verifikasi'); // Jawaban ciri khusus dari pengaju klaim
            $table->string('bukti_kepemilikan')->nullable(); // URL foto dokumen/faktur atau catatan
            
            $table->enum('status', [
                'Menunggu Verifikasi',
                'Disetujui',
                'Ditolak',
                'Menunggu Pengambilan',
                'Selesai',
                'Dibatalkan'
            ])->default('Menunggu Verifikasi');

            $table->text('alasan_penolakan')->nullable();
            $table->timestamps();

            $table->index(['report_id', 'status']);
            $table->index('user_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('claims');
    }
};
