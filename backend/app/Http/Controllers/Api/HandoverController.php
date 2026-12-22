<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\HandoverRequest;
use App\Http\Resources\ReturnRecordResource;
use App\Models\Claim;
use App\Models\Notification;
use App\Models\Report;
use App\Models\ReturnRecord;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class HandoverController extends Controller
{
    /**
     * Display recent return records for admin posko ledger.
     */
    public function index()
    {
        $records = ReturnRecord::with(['report', 'claim'])->orderBy('created_at', 'desc')->get();
        return ReturnRecordResource::collection($records);
    }

    /**
     * Complete physical handover at Posko with official return record.
     */
    public function store(HandoverRequest $request)
    {
        $admin = $request->user();
        $data = $request->validated();

        return DB::transaction(function () use ($admin, $data) {
            $report = Report::where('id', $data['report_id'])->lockForUpdate()->firstOrFail();
            $claim = Claim::where('id', $data['claim_id'])->lockForUpdate()->firstOrFail();

            if ((int) $claim->report_id !== (int) $report->id) {
                return response()->json([
                    'message' => 'Data klaim tidak sesuai dengan laporan barang yang dipilih.',
                ], 422);
            }

            // Validasi alur bisnis: Klaim dan barang harus berstatus 'Menunggu Pengambilan'
            if ($claim->status !== 'Menunggu Pengambilan' || $report->status !== 'Menunggu Pengambilan') {
                return response()->json([
                    'message' => 'Serah terima hanya dapat dilakukan untuk klaim yang telah disetujui dan menunggu pengambilan.',
                ], 422);
            }

            if (ReturnRecord::where('claim_id', $claim->id)->exists()) {
                return response()->json([
                    'message' => 'Berita acara serah terima untuk klaim ini sudah tercatat sebelumnya.',
                ], 422);
            }

            // Buat catatan Berita Acara Serah Terima
            $record = ReturnRecord::create([
                'report_id' => $report->id,
                'claim_id' => $claim->id,
                'nama_pemilik' => $data['nama_pemilik'],
                'nomor_identitas' => $data['nomor_identitas'],
                'verified_by' => $admin->nama,
                'tanggal_pengambilan' => now(),
                'status_verifikasi' => 'Identitas & Kepemilikan Terverifikasi Sah di Posko',
                'catatan' => $data['catatan'] ?? 'Barang telah diterima kembali oleh pemilik dalam kondisi baik.',
            ]);

            // Finalisasi status menjadi 'Selesai'
            $report->update(['status' => 'Selesai']);
            $claim->update(['status' => 'Selesai']);

            // Tandai laporan kehilangan aktif milik pengklaim dengan nama barang serupa sebagai 'Selesai'
            $normalizedItemName = mb_strtolower(trim($report->nama_barang));
            $matchingLostReports = Report::where('user_id', $claim->user_id)
                ->where('tipe_laporan', 'hilang')
                ->where('status', 'Aktif')
                ->whereRaw('LOWER(TRIM(nama_barang)) = ?', [$normalizedItemName])
                ->lockForUpdate()
                ->get();

            $completedLostIds = [];
            foreach ($matchingLostReports as $lostReport) {
                $lostReport->update(['status' => 'Selesai']);
                $completedLostIds[] = (string) $lostReport->id;
            }

            // Notifikasi ke pemilik barang
            Notification::create([
                'user_id' => $claim->user_id,
                'judul' => 'Serah Terima Barang Selesai',
                'pesan' => "Barang \"{$report->nama_barang}\" telah resmi diserahkan kepada Anda di Posko Lost & Found. Terima kasih!",
                'tipe' => 'success',
                'report_id' => $report->id,
                'claim_id' => $claim->id,
            ]);

            // Notifikasi ke penemu barang jika berbeda orang
            if ((int) $report->user_id !== (int) $claim->user_id) {
                Notification::create([
                    'user_id' => $report->user_id,
                    'judul' => 'Barang Temuan Telah Kembali ke Pemilik!',
                    'pesan' => "Kabar baik! Barang \"{$report->nama_barang}\" yang Anda temukan telah diambil oleh pemilik aslinya ({$data['nama_pemilik']}). Terima kasih atas integritas Anda!",
                    'tipe' => 'success',
                    'report_id' => $report->id,
                ]);
            }

            return response()->json([
                'message' => 'Berita acara serah terima berhasil dicatat. Status barang kini Selesai.',
                'data' => new ReturnRecordResource($record->load(['report', 'claim'])),
                'completed_lost_report_ids' => $completedLostIds,
            ], 201);
        });
    }
}
