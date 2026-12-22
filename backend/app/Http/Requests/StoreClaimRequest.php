<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreClaimRequest extends FormRequest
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
            'report_id' => ['required', 'exists:reports,id'],
            'alasan' => ['required', 'string', 'min:10'],
            'jawaban_verifikasi' => ['required', 'string', 'min:5'],
            'bukti_kepemilikan' => ['nullable'],
        ];
    }

    public function messages(): array
    {
        return [
            'report_id.required' => 'ID laporan barang wajib disertakan.',
            'alasan.required' => 'Alasan atau kronologi kehilangan barang wajib diisi.',
            'jawaban_verifikasi.required' => 'Jawaban ciri khusus barang wajib diisi untuk verifikasi kepemilikan oleh admin.',
        ];
    }
}
