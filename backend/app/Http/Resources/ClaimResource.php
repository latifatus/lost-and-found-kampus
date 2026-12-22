<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ClaimResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'report_id' => (string) $this->report_id,
            'report_nama_barang' => $this->report ? $this->report->nama_barang : '',
            'report_foto' => $this->report && $this->report->foto
                ? (str_starts_with($this->report->foto, 'http') ? $this->report->foto : url('storage/' . $this->report->foto))
                : '',
            'report_lokasi' => $this->report ? $this->report->lokasi : '',
            'report_ciri_khusus' => ($request->user('sanctum')?->isAdmin() && $this->report)
                ? $this->report->ciri_khusus
                : null,
            'user_id' => (string) $this->user_id,
            'user_nama' => $this->user ? $this->user->nama : '',
            'user_email' => $this->user ? $this->user->email : '',
            'user_nim' => $this->user ? $this->user->nim : null,
            'user_prodi' => $this->user ? $this->user->prodi : null,
            'alasan' => $this->alasan,
            'jawaban_verifikasi' => $this->jawaban_verifikasi,
            'bukti_kepemilikan' => $this->bukti_kepemilikan
                ? (str_starts_with($this->bukti_kepemilikan, 'claims/') ? url('storage/' . $this->bukti_kepemilikan) : $this->bukti_kepemilikan)
                : null,
            'status' => $this->status,
            'alasan_penolakan' => $this->alasan_penolakan,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
