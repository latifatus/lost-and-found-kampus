<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Report extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'tipe_laporan',
        'nama_barang',
        'kategori',
        'foto',
        'deskripsi',
        'lokasi',
        'detail_lokasi',
        'latitude',
        'longitude',
        'gps_accuracy',
        'lokasi_gps_tercatat',
        'tanggal',
        'waktu',
        'ciri_khusus',
        'status',
        'alasan_penolakan',
        'barang_fisik_diterima',
        'tanggal_fisik_diterima',
    ];

    /**
     * Default hidden attributes to protect sensitive secret cues from public API responses.
     */
    protected $hidden = [
        'ciri_khusus',
    ];

    protected $casts = [
        'latitude' => 'float',
        'longitude' => 'float',
        'gps_accuracy' => 'float',
        'lokasi_gps_tercatat' => 'boolean',
        'barang_fisik_diterima' => 'boolean',
        'tanggal_fisik_diterima' => 'datetime',
        'tanggal' => 'date:Y-m-d',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function claims()
    {
        return $this->hasMany(Claim::class);
    }

    public function returnRecord()
    {
        return $this->hasOne(ReturnRecord::class);
    }

    /**
     * Scope for publicly searchable active reports.
     */
    public function scopeActivePublic($query)
    {
        return $query->whereIn('status', ['Aktif', 'Dalam Proses Klaim', 'Menunggu Pengambilan', 'Selesai']);
    }
}
