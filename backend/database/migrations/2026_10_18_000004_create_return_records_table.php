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
        Schema::create('return_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->onDelete('cascade');
            $table->foreignId('claim_id')->constrained('claims')->onDelete('cascade');
            $table->string('nama_pemilik');
            $table->string('nomor_identitas'); // KTM / KTP
            $table->string('verified_by'); // Nama admin/petugas posko
            $table->timestamp('tanggal_pengambilan');
            $table->string('status_verifikasi')->default('Identitas & Kepemilikan Terverifikasi Sah');
            $table->text('catatan')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('return_records');
    }
};
