<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class HandoverRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return auth()->check() && auth()->user()->isAdmin();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'report_id' => ['required', 'exists:reports,id'],
            'claim_id' => ['required', 'exists:claims,id'],
            'nama_pemilik' => ['required', 'string', 'max:150'],
            'nomor_identitas' => ['required', 'string', 'max:50'],
            'catatan' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'nama_pemilik.required' => 'Nama pemilik sah penerima barang wajib dicatat.',
            'nomor_identitas.required' => 'Nomor identitas (KTM / KTP) wajib diperiksa dan dicatat.',
        ];
    }
}
