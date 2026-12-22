<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'nama' => 'required|string|max:100',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'nim' => 'nullable|string|unique:users,nim',
            'prodi' => 'nullable|string|max:100',
            'telepon' => 'nullable|string|max:20',
        ]);

        $user = User::create([
            'nama' => $validated['nama'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'user',
            'nim' => $validated['nim'] ?? null,
            'prodi' => $validated['prodi'] ?? null,
            'telepon' => $validated['telepon'] ?? null,
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Registrasi berhasil.',
            'token' => $token,
            'user' => [
                'id' => (string) $user->id,
                'nama' => $user->nama,
                'email' => $user->email,
                'role' => $user->role,
                'nim' => $user->nim,
                'prodi' => $user->prodi,
                'telepon' => $user->telepon,
                'created_at' => $user->created_at->toIso8601String(),
            ],
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Kombinasi email dan kata sandi tidak cocok.'],
            ]);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login berhasil.',
            'token' => $token,
            'user' => [
                'id' => (string) $user->id,
                'nama' => $user->nama,
                'email' => $user->email,
                'role' => $user->role,
                'nim' => $user->nim,
                'prodi' => $user->prodi,
                'telepon' => $user->telepon,
                'created_at' => $user->created_at->toIso8601String(),
            ],
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout berhasil.',
        ]);
    }

    public function me(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'user' => [
                'id' => (string) $user->id,
                'nama' => $user->nama,
                'email' => $user->email,
                'role' => $user->role,
                'nim' => $user->nim,
                'prodi' => $user->prodi,
                'telepon' => $user->telepon,
                'created_at' => $user->created_at->toIso8601String(),
            ],
        ]);
    }
}
