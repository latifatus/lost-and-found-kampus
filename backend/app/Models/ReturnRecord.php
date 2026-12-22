<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ReturnRecord extends Model
{
    use HasFactory;

    protected $fillable = [
        'report_id',
        'claim_id',
        'nama_pemilik',
        'nomor_identitas',
        'verified_by',
        'tanggal_pengambilan',
        'status_verifikasi',
        'catatan',
    ];

    protected $casts = [
        'tanggal_pengambilan' => 'datetime',
    ];

    public function report()
    {
        return $this->belongsTo(Report::class);
    }

    public function claim()
    {
        return $this->belongsTo(Claim::class);
    }
}
