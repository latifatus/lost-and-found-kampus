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
        Schema::create('reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->enum('tipe_laporan', ['hilang', 'ditemukan']);
            $table->string('nama_barang');
            $table->string('kategori');
            $table->string('foto')->nullable();
            $table->text('deskripsi');
            $table->string('lokasi');
            $table->string('detail_lokasi')->nullable();
            
            // Koordinat Geolocation / GPS
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->decimal('gps_accuracy', 8, 2)->nullable();
            $table->boolean('lokasi_gps_tercatat')->default(false);

            $table->date('tanggal');
            $table->string('waktu');
            
            // Ciri khusus: rahasia, hanya dapat dibaca pelapor & admin
            $table->text('ciri_khusus');

            // Status alur bisnis
            $table->enum('status', [
                'Menunggu Penyerahan', // Khusus barang ditemukan belum diserahkan ke posko
                'Menunggu Verifikasi', // Menunggu persetujuan admin pengelola
                'Aktif',               // Disetujui admin dan siap diklaim / dicari
                'Dalam Proses Klaim',  // Ada klaim yang sedang diverifikasi admin
                'Menunggu Pengambilan',// Klaim disetujui, menunggu pengambilan fisik di posko
                'Selesai',             // Serah terima selesai dengan berita acara
                'Ditolak'              // Laporan ditolak oleh admin
            ])->default('Menunggu Verifikasi');

            $table->text('alasan_penolakan')->nullable();
            $table->boolean('barang_fisik_diterima')->default(false);
            $table->timestamp('tanggal_fisik_diterima')->nullable();

            $table->timestamps();

            // Indexes for fast searching
            $table->index(['tipe_laporan', 'status']);
            $table->index('kategori');
            $table->index('lokasi');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reports');
    }
};
