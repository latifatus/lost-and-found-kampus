<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreReportRequest;
use App\Http\Resources\ReportResource;
use App\Models\Notification;
use App\Models\Report;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ReportController extends Controller
{
    /**
     * Display a listing of reports with privacy filtering.
     */
    public function index(Request $request)
    {
        $user = $request->user('sanctum');
        $isAdmin = $user && $user->isAdmin();

        $query = Report::with('user');

        // Business Rule: Publik hanya boleh melihat laporan aktif yang telah diverifikasi
        // Pengguna non-admin hanya dapat melihat laporan menunggu verifikasi/penyerahan jika miliknya sendiri.
        if (!$isAdmin) {
            $query->where(function ($q) use ($user) {
                $q->whereIn('status', ['Aktif', 'Dalam Proses Klaim', 'Menunggu Pengambilan', 'Selesai']);
                if ($user) {
                    $q->orWhere('user_id', $user->id);
                }
            });
        }

        // Filter tipe
        if ($request->filled('tipe') && $request->tipe !== 'semua') {
            $query->where('tipe_laporan', $request->tipe);
        }

        // Filter kategori
        if ($request->filled('kategori') && $request->kategori !== 'Semua') {
            $query->where('kategori', $request->kategori);
        }

        // Filter lokasi
        if ($request->filled('lokasi') && $request->lokasi !== 'Semua') {
            $query->where('lokasi', 'like', '%' . $request->lokasi . '%');
        }

        // Filter status
        if ($request->filled('status') && $request->status !== 'Semua') {
            $query->where('status', $request->status);
        }

        // Search text
        if ($request->filled('q')) {
            $q = $request->q;
            $query->where(function ($sub) use ($q) {
                $sub->where('nama_barang', 'like', "%{$q}%")
                    ->orWhere('deskripsi', 'like', "%{$q}%")
                    ->orWhere('lokasi', 'like', "%{$q}%");
            });
        }

        // Sort by date created desc
        $reports = $query->orderBy('created_at', 'desc')->get();

        return ReportResource::collection($reports);
    }

    /**
     * Store a newly created report in storage.
     */
    public function store(StoreReportRequest $request)
    {
        $user = $request->user();
        $data = $request->validated();

        // Handle photo upload
        $fotoPath = null;
        if ($request->hasFile('foto')) {
            $fotoPath = $request->file('foto')->store('reports', 'public');
        } elseif ($request->filled('foto_url')) {
            $fotoPath = $request->foto_url;
        }

        // Determine initial status according to business rules
        $isFound = $data['tipe_laporan'] === 'ditemukan';
        $initialStatus = $isFound ? 'Menunggu Penyerahan' : 'Menunggu Verifikasi';

        $report = Report::create([
            'user_id' => $user->id,
            'tipe_laporan' => $data['tipe_laporan'],
            'nama_barang' => $data['nama_barang'],
            'kategori' => $data['kategori'],
            'foto' => $fotoPath,
            'deskripsi' => $data['deskripsi'],
            'lokasi' => $data['lokasi'],
            'detail_lokasi' => $data['detail_lokasi'] ?? null,
            'latitude' => $data['latitude'] ?? null,
            'longitude' => $data['longitude'] ?? null,
            'gps_accuracy' => $data['gps_accuracy'] ?? null,
            'lokasi_gps_tercatat' => (bool) ($data['lokasi_gps_tercatat'] ?? false),
            'tanggal' => $data['tanggal'],
            'waktu' => $data['waktu'],
            'ciri_khusus' => $data['ciri_khusus'],
            'status' => $initialStatus,
            'barang_fisik_diterima' => false,
        ]);

        // Send confirmation notification to user
        Notification::create([
            'user_id' => $user->id,
            'judul' => 'Laporan Berhasil Dibuat',
            'pesan' => $isFound
                ? "Laporan barang temuan \"{$report->nama_barang}\" berhasil dibuat. Silakan serahkan barang fisik ke Posko Lost & Found Kampus (Gedung Rektorat Lt. 1)."
                : "Laporan kehilangan \"{$report->nama_barang}\" berhasil dikirim. Menunggu verifikasi admin pengelola kampus.",
            'tipe' => 'info',
            'report_id' => $report->id,
        ]);

        // Send alert notification to Admin
        $admins = User::where('role', 'admin')->get();
        foreach ($admins as $admin) {
            Notification::create([
                'user_id' => $admin->id,
                'judul' => "Laporan Baru: {$report->nama_barang}",
                'pesan' => "Mahasiswa {$user->nama} melaporkan {$report->tipe_laporan} barang di {$report->lokasi}.",
                'tipe' => 'warning',
                'report_id' => $report->id,
            ]);
        }

        return response()->json([
            'message' => 'Laporan berhasil dibuat.',
            'data' => new ReportResource($report->load('user')),
        ], 201);
    }

    /**
     * Display the specified report.
     */
    public function show(Request $request, Report $report)
    {
        return new ReportResource($report->load('user'));
    }

    /**
     * Admin action: Verify report (Approve / Reject)
     */
    public function verify(Request $request, Report $report)
    {
        $request->validate([
            'approved' => 'required|boolean',
            'alasan_penolakan' => 'nullable|string',
        ]);

        if ($report->status !== 'Menunggu Verifikasi') {
            return response()->json([
                'message' => 'Hanya laporan berstatus Menunggu Verifikasi yang dapat diproses.',
            ], 422);
        }

        $approved = (bool) $request->approved;
        if ($approved && $report->tipe_laporan === 'ditemukan' && !$report->barang_fisik_diterima) {
            return response()->json([
                'message' => 'Barang temuan harus diterima fisiknya di Posko terlebih dahulu sebelum disetujui.',
            ], 422);
        }

        $newStatus = $approved ? 'Aktif' : 'Ditolak';

        $report->update([
            'status' => $newStatus,
            'alasan_penolakan' => $approved ? null : ($request->alasan_penolakan ?? 'Laporan tidak memenuhi kriteria.'),
        ]);

        Notification::create([
            'user_id' => $report->user_id,
            'judul' => $approved ? 'Laporan Anda Disetujui' : 'Laporan Tidak Disetujui',
            'pesan' => $approved
                ? "Laporan \"{$report->nama_barang}\" telah disetujui dan kini aktif dipublikasikan."
                : "Laporan \"{$report->nama_barang}\" ditolak: " . ($request->alasan_penolakan ?? 'Data belum sesuai.'),
            'tipe' => $approved ? 'success' : 'alert',
            'report_id' => $report->id,
        ]);

        return response()->json([
            'message' => $approved ? 'Laporan berhasil diverifikasi dan aktif.' : 'Laporan berhasil ditolak.',
            'data' => new ReportResource($report->fresh()->load('user')),
        ]);
    }

    /**
     * Admin action: Confirm physical item received at Posko
     */
    public function receivePhysical(Request $request, Report $report)
    {
        if ($report->tipe_laporan !== 'ditemukan') {
            return response()->json(['message' => 'Hanya barang temuan yang dapat dicatat penyerahan fisiknya.'], 400);
        }

        if ($report->status !== 'Menunggu Penyerahan' || $report->barang_fisik_diterima) {
            return response()->json([
                'message' => 'Barang fisik sudah diterima sebelumnya atau status laporan tidak lagi Menunggu Penyerahan.',
            ], 422);
        }

        $report->update([
            'barang_fisik_diterima' => true,
            'tanggal_fisik_diterima' => now(),
            'status' => 'Menunggu Verifikasi', // Ready for admin approval inspection
        ]);

        Notification::create([
            'user_id' => $report->user_id,
            'judul' => 'Barang Fisik Telah Diterima di Posko',
            'pesan' => "Terima kasih! Fisik barang \"{$report->nama_barang}\" telah resmi diterima oleh petugas di Posko Lost & Found Kampus.",
            'tipe' => 'success',
            'report_id' => $report->id,
        ]);

        return response()->json([
            'message' => 'Penerimaan fisik barang berhasil dicatat di Posko.',
            'data' => new ReportResource($report->fresh()->load('user')),
        ]);
    }

    /**
     * Owner or Admin action: Mark an active lost report as 'Selesai' (already found/returned)
     */
    public function markComplete(Request $request, Report $report)
    {
        $user = $request->user();

        if (!$user->isAdmin() && (int) $report->user_id !== (int) $user->id) {
            return response()->json(['message' => 'Anda tidak memiliki hak untuk menyelesaikan laporan ini.'], 403);
        }

        if ($report->tipe_laporan !== 'hilang' || $report->status !== 'Aktif') {
            return response()->json([
                'message' => 'Hanya laporan barang hilang berstatus Aktif yang dapat ditandai selesai.',
            ], 422);
        }

        $report->update(['status' => 'Selesai']);

        Notification::create([
            'user_id' => $report->user_id,
            'judul' => 'Laporan Kehilangan Selesai',
            'pesan' => "Laporan kehilangan \"{$report->nama_barang}\" telah ditandai selesai dan diarsipkan.",
            'tipe' => 'success',
            'report_id' => $report->id,
        ]);

        return response()->json([
            'message' => 'Laporan kehilangan berhasil ditandai selesai.',
            'data' => new ReportResource($report->fresh()->load('user')),
        ]);
    }

    /**
     * Remove the specified report from storage.
     */
    public function destroy(Request $request, Report $report)
    {
        $user = $request->user();

        if (!$user->isAdmin() && (int) $report->user_id !== (int) $user->id) {
            return response()->json(['message' => 'Anda tidak memiliki hak untuk menghapus laporan ini.'], 403);
        }

        if (!$user->isAdmin()) {
            if (in_array($report->status, ['Dalam Proses Klaim', 'Menunggu Pengambilan', 'Selesai'], true)) {
                return response()->json([
                    'message' => 'Laporan yang sedang dalam proses klaim, menunggu pengambilan, atau telah selesai tidak dapat dihapus.',
                ], 422);
            }

            if ($report->tipe_laporan === 'ditemukan' && $report->barang_fisik_diterima) {
                return response()->json([
                    'message' => 'Barang temuan yang fisiknya sudah diterima di Posko tidak dapat dihapus sendiri. Hubungi petugas Posko.',
                ], 422);
            }
        }

        if ($report->foto && !str_starts_with($report->foto, 'http')) {
            Storage::disk('public')->delete($report->foto);
        }

        $report->delete();

        return response()->json(['message' => 'Laporan berhasil dihapus.']);
    }
}
