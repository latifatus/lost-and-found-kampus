<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreReportRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return auth()->check();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'tipe_laporan' => ['required', 'in:hilang,ditemukan'],
            'nama_barang' => ['required', 'string', 'min:3', 'max:150'],
            'kategori' => ['required', 'string'],
            'deskripsi' => ['required', 'string', 'min:10'],
            'lokasi' => ['required', 'string', 'max:255'],
            'detail_lokasi' => ['nullable', 'string', 'max:255'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'gps_accuracy' => ['nullable', 'numeric'],
            'lokasi_gps_tercatat' => ['nullable', 'boolean'],
            'tanggal' => ['required', 'date'],
            'waktu' => ['required', 'string', 'max:50'],
            'ciri_khusus' => ['required', 'string', 'min:5'],
            'foto' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:5120'], // Max 5MB file upload
        ];
    }

    public function messages(): array
    {
        return [
            'nama_barang.required' => 'Nama barang wajib diisi.',
            'kategori.required' => 'Kategori barang wajib dipilih.',
            'lokasi.required' => 'Lokasi barang wajib diisi.',
            'ciri_khusus.required' => 'Ciri khusus rahasia wajib diisi untuk verifikasi kepemilikan.',
            'foto.image' => 'Berkas harus berupa gambar yang valid (JPEG, PNG, JPG, WebP).',
            'foto.max' => 'Ukuran foto maksimal adalah 5MB.',
        ];
    }
}
