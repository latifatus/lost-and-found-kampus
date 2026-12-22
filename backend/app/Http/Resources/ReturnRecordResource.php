<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReturnRecordResource extends JsonResource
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
            'claim_id' => (string) $this->claim_id,
            'nama_barang' => $this->report ? $this->report->nama_barang : '',
            'nama_pemilik' => $this->nama_pemilik,
            'nomor_identitas' => $this->nomor_identitas,
            'verified_by' => $this->verified_by,
            'tanggal_pengambilan' => $this->tanggal_pengambilan?->format('d F Y, H:i') . ' WIB',
            'status_verifikasi' => $this->status_verifikasi,
            'catatan' => $this->catatan,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
