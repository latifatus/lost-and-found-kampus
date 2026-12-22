<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreClaimRequest;
use App\Http\Resources\ClaimResource;
use App\Models\Claim;
use App\Models\Notification;
use App\Models\Report;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ClaimController extends Controller
{
    /**
     * Display a listing of claims.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        $query = Claim::with(['report', 'user']);

        // Jika bukan admin, hanya tampilkan klaim miliknya sendiri
        if (!$user->isAdmin() || $request->boolean('user_only')) {
            $query->where('user_id', $user->id);
        }

        $claims = $query->orderBy('created_at', 'desc')->get();

        return ClaimResource::collection($claims);
    }

    /**
     * Store a newly created claim with race-condition & concurrency lock.
     */
    public function store(StoreClaimRequest $request)
    {
        $user = $request->user();
        $data = $request->validated();

        return DB::transaction(function () use ($user, $data) {
            // Lock the report row to prevent race conditions from concurrent claims
            $report = Report::where('id', $data['report_id'])->lockForUpdate()->first();

            if (!$report) {
                return response()->json(['message' => 'Data barang tidak ditemukan.'], 404);
            }

            if ($report->tipe_laporan !== 'ditemukan') {
                return response()->json(['message' => 'Hanya barang berstatus ditemukan yang dapat diklaim.'], 422);
            }

            // Aturan Bisnis Wajib: Pelapor tidak boleh mengklaim barang yang dilaporkannya sendiri!
            if ((int) $report->user_id === (int) $user->id) {
                return response()->json([
                    'message' => 'Anda tidak dapat mengajukan klaim untuk barang yang Anda laporkan sendiri.',
                ], 422);
            }

            if (!$report->barang_fisik_diterima) {
                return response()->json([
                    'message' => 'Barang temuan belum diterima fisiknya di Posko sehingga belum dapat diklaim.',
                ], 422);
            }

            // Pastikan barang masih dalam status Aktif (tidak sedang dalam proses klaim orang lain)
            if ($report->status !== 'Aktif') {
                return response()->json([
                    'message' => 'Barang ini sedang tidak dapat diklaim karena sudah dalam proses verifikasi pihak lain atau telah selesai.',
                ], 422);
            }

            // Simpan klaim baru
            $claim = Claim::create([
                'report_id' => $report->id,
                'user_id' => $user->id,
                'alasan' => $data['alasan'],
                'jawaban_verifikasi' => $data['jawaban_verifikasi'],
                'bukti_kepemilikan' => $data['bukti_kepemilikan'] ?? null,
                'status' => 'Menunggu Verifikasi',
            ]);

            // Kunci status barang menjadi 'Dalam Proses Klaim'
            $report->update([
                'status' => 'Dalam Proses Klaim',
            ]);

            // Notifikasi ke pemohon klaim
            Notification::create([
                'user_id' => $user->id,
                'judul' => 'Klaim Berhasil Diajukan',
                'pesan' => "Pengajuan klaim Anda untuk \"{$report->nama_barang}\" telah tercatat. Admin akan mencocokkan jawaban verifikasi Anda.",
                'tipe' => 'info',
                'report_id' => $report->id,
                'claim_id' => $claim->id,
            ]);

            // Notifikasi ke seluruh Admin Pengelola
            $admins = User::where('role', 'admin')->get();
            foreach ($admins as $admin) {
                Notification::create([
                    'user_id' => $admin->id,
                    'judul' => 'Pengajuan Klaim Masuk',
                    'pesan' => "Mahasiswa {$user->nama} mengajukan klaim untuk \"{$report->nama_barang}\".",
                    'tipe' => 'warning',
                    'report_id' => $report->id,
                    'claim_id' => $claim->id,
                ]);
            }

            return response()->json([
                'message' => 'Pengajuan klaim berhasil dikirim.',
                'data' => new ClaimResource($claim->load(['report', 'user'])),
            ], 201);
        });
    }

    /**
     * User action: Cancel own pending claim
     */
    public function cancel(Request $request, Claim $claim)
    {
        $user = $request->user();

        if (!$user->isAdmin() && (int) $claim->user_id !== (int) $user->id) {
            return response()->json(['message' => 'Anda tidak memiliki hak untuk membatalkan klaim ini.'], 403);
        }

        if ($claim->status !== 'Menunggu Verifikasi') {
            return response()->json([
                'message' => 'Hanya klaim berstatus Menunggu Verifikasi yang dapat dibatalkan.',
            ], 422);
        }

        return DB::transaction(function () use ($claim) {
            $lockedClaim = Claim::where('id', $claim->id)->lockForUpdate()->firstOrFail();
            if ($lockedClaim->status !== 'Menunggu Verifikasi') {
                return response()->json([
                    'message' => 'Hanya klaim berstatus Menunggu Verifikasi yang dapat dibatalkan.',
                ], 422);
            }

            $lockedClaim->update(['status' => 'Dibatalkan']);

            $report = Report::where('id', $lockedClaim->report_id)->lockForUpdate()->first();
            // Kembalikan status barang menjadi Aktif agar dapat diklaim mahasiswa lain
            if ($report) {
                $report->update(['status' => 'Aktif']);
            }

            $itemName = $report ? $report->nama_barang : 'Barang Kampus';

            Notification::create([
                'user_id' => $lockedClaim->user_id,
                'judul' => 'Klaim Dibatalkan',
                'pesan' => "Pengajuan klaim untuk \"{$itemName}\" telah dibatalkan.",
                'tipe' => 'info',
                'report_id' => $lockedClaim->report_id,
                'claim_id' => $lockedClaim->id,
            ]);

            $admins = User::where('role', 'admin')->get();
            foreach ($admins as $admin) {
                Notification::create([
                    'user_id' => $admin->id,
                    'judul' => 'Pengajuan Klaim Dibatalkan',
                    'pesan' => "Pengajuan klaim untuk \"{$itemName}\" telah dibatalkan. Status barang kembali Aktif.",
                    'tipe' => 'info',
                    'report_id' => $lockedClaim->report_id,
                    'claim_id' => $lockedClaim->id,
                ]);
            }

            return response()->json(['message' => 'Pengajuan klaim berhasil dibatalkan. Status barang kembali aktif.']);
        });
    }

    /**
     * Admin action: Process claim (Approve or Reject)
     */
    public function process(Request $request, Claim $claim)
    {
        $request->validate([
            'approved' => 'required|boolean',
            'alasan_penolakan' => 'nullable|string',
        ]);

        $approved = (bool) $request->approved;

        return DB::transaction(function () use ($claim, $approved, $request) {
            $lockedClaim = Claim::where('id', $claim->id)->lockForUpdate()->firstOrFail();

            if ($lockedClaim->status !== 'Menunggu Verifikasi') {
                return response()->json([
                    'message' => 'Klaim ini sudah diproses sebelumnya.',
                ], 422);
            }

            $report = Report::where('id', $lockedClaim->report_id)->lockForUpdate()->firstOrFail();

            $newClaimStatus = $approved ? 'Menunggu Pengambilan' : 'Ditolak';
            $lockedClaim->update([
                'status' => $newClaimStatus,
                'alasan_penolakan' => $approved ? null : ($request->alasan_penolakan ?? 'Jawaban verifikasi tidak cocok dengan ciri khusus.'),
            ]);

            // Jika disetujui, barang ikut menunggu pengambilan di posko.
            // Jika ditolak, barang dikembalikan ke status 'Aktif' agar dapat dicari/diklaim pemilik aslinya!
            $newReportStatus = $approved ? 'Menunggu Pengambilan' : 'Aktif';
            $report->update(['status' => $newReportStatus]);

            Notification::create([
                'user_id' => $lockedClaim->user_id,
                'judul' => $approved ? 'Klaim Anda Telah Disetujui!' : 'Klaim Ditolak',
                'pesan' => $approved
                    ? "Selamat! Klaim Anda untuk \"{$report->nama_barang}\" telah disetujui. Silakan ambil barang di Posko Rektorat Lt. 1 dengan menunjukkan identitas resmi."
                    : "Mohon maaf, klaim Anda untuk \"{$report->nama_barang}\" ditolak: " . ($request->alasan_penolakan ?? 'Data bukti belum cocok.'),
                'tipe' => $approved ? 'success' : 'alert',
                'report_id' => $report->id,
                'claim_id' => $lockedClaim->id,
            ]);

            return response()->json([
                'message' => $approved ? 'Klaim disetujui. Menunggu pengambilan fisik di posko.' : 'Klaim berhasil ditolak. Barang kembali aktif.',
                'data' => new ClaimResource($lockedClaim->load(['report', 'user'])),
            ]);
        });
    }
}
