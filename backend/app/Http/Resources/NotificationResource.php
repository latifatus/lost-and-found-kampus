<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NotificationResource extends JsonResource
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
            'user_id' => (string) $this->user_id,
            'judul' => $this->judul,
            'pesan' => $this->pesan,
            'tipe' => $this->tipe,
            'dibaca' => (bool) $this->dibaca,
            'report_id' => $this->report_id ? (string) $this->report_id : null,
            'claim_id' => $this->claim_id ? (string) $this->claim_id : null,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
