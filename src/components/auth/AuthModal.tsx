import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Lock, Mail, User, AlertCircle, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const {
    showAuthModal,
    setShowAuthModal,
    authModalMode,
    setAuthModalMode,
    login,
    register,
  } = useApp();

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // Register form state
  const [regNama, setRegNama] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regNim, setRegNim] = useState('');
  const [regProdi, setRegProdi] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!showAuthModal) return null;


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!loginEmail.trim() || !loginPassword) {
      setErrorMsg('Mohon isi email dan password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await login(loginEmail, loginPassword);

      if (!res.success) {
        setErrorMsg(res.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };


  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!regNama.trim()) {
      setErrorMsg('Nama lengkap wajib diisi.');
      return;
    }
    if (!regEmail.trim() || !regEmail.includes('@')) {
      setErrorMsg('Gunakan format email yang valid (disarankan email kampus @unimal.ac.id).');
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg('Password minimal 6 karakter.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMsg('Konfirmasi password tidak cocok.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await register({
        nama: regNama,
        email: regEmail,
        password: regPassword,
        nim: regNim,
        prodi: regProdi,
      });

      if (!res.success) {
        setErrorMsg(res.message);
      } else {
        setSuccessMsg(res.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0f172a]/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div
        className="bg-white w-full max-w-md rounded-2xl sm:rounded-3xl border border-[#e2ddd1] shadow-2xl overflow-hidden my-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#f1ede2] bg-[#f8f6f0] flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-[#0f172a]">
            {authModalMode === 'login' ? 'Masuk ke Akun Kampus' : 'Daftar Akun Baru'}
          </h2>
          <button
            onClick={() => setShowAuthModal(false)}
            className="p-1.5 text-[#64748b] hover:text-[#0f172a] hover:bg-[#ebe6db] rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {successMsg && (
            <div className="p-3 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] text-xs text-[#166534] flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-xs text-[#dc2626] flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {authModalMode === 'login' ? (
            /* LOGIN FORM */
            <form onSubmit={handleLogin} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-bold text-[#1e3a8a] uppercase mb-1">
                  Email Kampus
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-email-input"
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="nama@unimal.ac.id"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-[#f8f6f0] border border-[#e2ddd1] rounded-xl text-xs sm:text-sm text-[#0f172a] placeholder-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1e3a8a] uppercase mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password-input"
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-[#f8f6f0] border border-[#e2ddd1] rounded-xl text-xs sm:text-sm text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-[#64748b]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded text-[#1e3a8a] focus:ring-[#1e3a8a]"
                  />
                  <span>Ingat saya</span>
                </label>
                <button
                  type="button"
                  onClick={() => alert('Untuk reset kata sandi akun kampus, silakan hubungi petugas pengelola di Posko Gedung Rektorat Lt. 1.')}
                  className="text-[#1e3a8a] font-bold hover:underline"
                >
                  Lupa password?
                </button>
              </div>

              <button
                id="login-submit-btn"
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 mt-2 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm shadow-xs transition-colors"
              >
                {isSubmitting ? 'Memproses...' : 'Masuk'}
              </button>

              <div className="text-center pt-2 text-xs text-[#64748b]">
                Belum memiliki akun?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setAuthModalMode('register');
                  }}
                  className="font-bold text-[#1e3a8a] hover:underline"
                >
                  Daftar Sekarang
                </button>
              </div>
            </form>
          ) : (
            /* REGISTER FORM */
            <form onSubmit={handleRegister} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-bold text-[#1e3a8a] uppercase mb-1">
                  Nama Lengkap <span className="text-[#dc2626]">*</span>
                </label>
                <input
                  id="reg-name-input"
                  type="text"
                  value={regNama}
                  onChange={(e) => setRegNama(e.target.value)}
                  placeholder="Nama Lengkap Anda"
                  className="w-full px-3.5 py-2.5 bg-[#f8f6f0] border border-[#e2ddd1] rounded-xl text-xs sm:text-sm text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1e3a8a] uppercase mb-1">
                  Email Kampus <span className="text-[#dc2626]">*</span>
                </label>
                <input
                  id="reg-email-input"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="nama@unimal.ac.id"
                  className="w-full px-3.5 py-2.5 bg-[#f8f6f0] border border-[#e2ddd1] rounded-xl text-xs sm:text-sm text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-[#1e3a8a] uppercase mb-1">
                    NIM
                  </label>
                  <input
                    type="text"
                    value={regNim}
                    onChange={(e) => setRegNim(e.target.value)}
                    placeholder="220150000"
                    className="w-full px-3.5 py-2 bg-[#f8f6f0] border border-[#e2ddd1] rounded-xl text-xs text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1e3a8a] uppercase mb-1">
                    Prodi
                  </label>
                  <input
                    type="text"
                    value={regProdi}
                    onChange={(e) => setRegProdi(e.target.value)}
                    placeholder="Teknik Informatika"
                    className="w-full px-3.5 py-2 bg-[#f8f6f0] border border-[#e2ddd1] rounded-xl text-xs text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-[#1e3a8a] uppercase mb-1">
                    Password <span className="text-[#dc2626]">*</span>
                  </label>
                  <input
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2 bg-[#f8f6f0] border border-[#e2ddd1] rounded-xl text-xs text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1e3a8a] uppercase mb-1">
                    Konfirmasi <span className="text-[#dc2626]">*</span>
                  </label>
                  <input
                    type="password"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2 bg-[#f8f6f0] border border-[#e2ddd1] rounded-xl text-xs text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                  />
                </div>
              </div>

              <button
                id="reg-submit-btn"
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 mt-2 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm shadow-xs transition-colors"
              >
                {isSubmitting ? "Memproses..." : "Daftar Akun"}
              </button>

              <div className="text-center pt-2 text-xs text-[#64748b]">
                Sudah punya akun?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setAuthModalMode('login');
                  }}
                  className="font-bold text-[#1e3a8a] hover:underline"
                >
                  Masuk di Sini
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
