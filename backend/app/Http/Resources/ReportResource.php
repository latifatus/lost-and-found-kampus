<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReportResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $user = $request->user('sanctum');

        // Ciri khusus hanya dapat dilihat oleh Admin dan pemilik laporan.
        $canSeeCiriKhusus = $user && (
            $user->isAdmin() ||
            (int) $user->id === (int) $this->user_id
        );

        return [
            'id' => (string) $this->id,
            'user_id' => (string) $this->user_id,
            'user_nama' => $this->user
                ? $this->user->nama
                : 'Pengguna Kampus',
            'user_email' => $this->user
                ? $this->user->email
                : '',

            'tipe_laporan' => $this->tipe_laporan,
            'nama_barang' => $this->nama_barang,
            'kategori' => $this->kategori,

            // URL foto menggunakan alamat request Laravel.
            'foto' => $this->foto
                ? (
                    str_starts_with($this->foto, 'http')
                        ? $this->foto
                        : url('storage/' . $this->foto)
                )
                : null,

            'deskripsi' => $this->deskripsi,
            'lokasi' => $this->lokasi,
            'detail_lokasi' => $this->detail_lokasi,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'gps_accuracy' => $this->gps_accuracy,
            'lokasi_gps_tercatat' => (bool) $this->lokasi_gps_tercatat,
            'tanggal' => $this->tanggal
                ? $this->tanggal->format('Y-m-d')
                : null,
            'waktu' => $this->waktu,

            // Ciri khusus dirahasiakan dari publik.
            'ciri_khusus' => $canSeeCiriKhusus
                ? $this->ciri_khusus
                : null,

            'has_ciri_khusus' => true,

            'status' => $this->status,
            'alasan_penolakan' => $this->alasan_penolakan,
            'barang_fisik_diterima' => (bool) $this->barang_fisik_diterima,
            'tanggal_fisik_diterima' => $this->tanggal_fisik_diterima?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
