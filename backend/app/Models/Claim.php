<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Claim extends Model
{
    use HasFactory;

    protected $fillable = [
        'report_id',
        'user_id',
        'alasan',
        'jawaban_verifikasi',
        'bukti_kepemilikan',
        'status',
        'alasan_penolakan',
    ];

    public function report()
    {
        return $this->belongsTo(Report::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function returnRecord()
    {
        return $this->hasOne(ReturnRecord::class);
    }
}
