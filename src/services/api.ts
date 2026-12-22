
/**
 * Lost & Found Kampus - API Service Client
 *
 * Menghubungkan React dengan Laravel 12.
 * Mendukung:
 * - Laravel Sanctum Bearer Token
 * - Multipart FormData untuk upload foto
 * - Pengambilan laporan publik dan admin
 * - Autentikasi pengguna
 * - Pengelolaan laporan, klaim, dan notifikasi
 */

import {
  AppNotification,
  Report,
  Claim,
  ReportType,
  ReturnRecord,
  User,
} from '../types';

export const API_BASE_URL =
  (import.meta as unknown as {
    env?: { VITE_API_BASE_URL?: string };
  }).env?.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';


class ApiClient {
  private token: string | null = null;

  constructor() {
    this.token =
      typeof window !== 'undefined'
        ? localStorage.getItem('auth_token')
        : null;
  }

  // ==========================================
  // TOKEN MANAGEMENT
  // ==========================================

  public setToken(token: string | null): void {
    this.token = token;

    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('auth_token', token);
      } else {
        localStorage.removeItem('auth_token');
      }
    }
  }

  public getToken(): string | null {
    return this.token;
  }

  // ==========================================
  // REQUEST HEADERS
  // ==========================================

  private getHeaders(isMultipart = false): HeadersInit {
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };

    if (!isMultipart) {
      headers['Content-Type'] = 'application/json';
    }

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  // ==========================================
  // UNIVERSAL REQUEST
  // ==========================================

  public async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const isMultipart = options.body instanceof FormData;

    const url = `${API_BASE_URL}${
      endpoint.startsWith('/') ? endpoint : `/${endpoint}`
    }`;

    const requestToken = this.token;
    const timeoutController = new AbortController();
    let didTimeout = false;
    const timeoutId = window.setTimeout(() => {
      didTimeout = true;
      timeoutController.abort();
    }, 15000);

    const externalSignal = options.signal;
    const onExternalAbort = () => timeoutController.abort();
    if (externalSignal) {
      if (externalSignal.aborted) {
        timeoutController.abort();
      } else {
        externalSignal.addEventListener('abort', onExternalAbort, { once: true });
      }
    }

    const config: RequestInit = {
      ...options,
      signal: timeoutController.signal,
      headers: {
        ...this.getHeaders(isMultipart),
        ...(options.headers || {}),
      },
    };

    try {
      const response = await fetch(url, config);

      if (response.status === 401) {
        if (requestToken && this.token === requestToken) {
          this.setToken(null);
        }
        throw new Error(
          'Sesi Anda telah berakhir. Silakan login kembali.'
        );
      }

      if (response.status === 403) {
        throw new Error(
          'Anda tidak memiliki hak akses untuk tindakan ini.'
        );
      }

      const rawText = await response.text();
      let data: any = null;
      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = null;
        }
      }

      if (!response.ok) {
        const firstFieldError =
          data?.errors && typeof data.errors === 'object'
            ? Object.values(data.errors).flat()[0]
            : null;
        const errorMsg =
          (typeof firstFieldError === 'string' && firstFieldError) ||
          data?.message ||
          `Permintaan gagal (${response.status})`;

        throw new Error(errorMsg);
      }

      return data as T;

    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        if (!didTimeout) {
          const abortedErr = new Error('Permintaan dibatalkan.');
          abortedErr.name = 'RequestAbortedError';
          throw abortedErr;
        }
        throw new Error('Koneksi ke server melebihi batas waktu (timeout). Silakan coba lagi.');
      }
      const message =
        err instanceof Error
          ? err.message
          : 'Gagal menghubungi server backend.';

      throw new Error(message);
    } finally {
      window.clearTimeout(timeoutId);
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    }
  }

  // ==========================================
  // AUTHENTICATION
  // ==========================================

  public async login(
    email: string,
    password: string
  ): Promise<{ token: string; user: User }> {
    return this.request('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  public async register(payload: {
    nama: string;
    email: string;
    password?: string;
    nim?: string;
    prodi?: string;
    telepon?: string;
  }): Promise<{ token: string; user: User }> {
    return this.request('/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public async logout(): Promise<{ message: string }> {
    try {
      return await this.request('/logout', {
        method: 'POST',
      });
    } finally {
      this.setToken(null);
    }
  }

  public async getCurrentUser(): Promise<{ user: User }> {
    return this.request('/me');
  }

  // ==========================================
  // REPORTS
  // ==========================================

  // Laporan publik dan laporan milik pengguna
  public async getReports(
    params?: {
      tipe?: ReportType | 'semua';
      status?: string;
      kategori?: string;
      lokasi?: string;
      q?: string;
    },
    signal?: AbortSignal
  ): Promise<{ data: Report[] }> {

    const query = new URLSearchParams();

    if (params) {
      if (params.tipe && params.tipe !== 'semua') {
        query.append('tipe', params.tipe);
      }

      if (params.status && params.status !== 'semua') {
        query.append('status', params.status);
      }

      if (params.kategori && params.kategori !== 'Semua') {
        query.append('kategori', params.kategori);
      }

      if (params.lokasi && params.lokasi !== 'Semua') {
        query.append('lokasi', params.lokasi);
      }

      if (params.q) {
        query.append('q', params.q);
      }
    }

    const qs = query.toString()
      ? `?${query.toString()}`
      : '';

    return this.request(`/reports${qs}`, { signal });
  }

  // Seluruh laporan khusus Dashboard Admin
  public async getAdminReports(
    params?: {
      tipe?: ReportType | 'semua';
      status?: string;
      kategori?: string;
      lokasi?: string;
      q?: string;
    },
    signal?: AbortSignal
  ): Promise<{ data: Report[] }> {

    const query = new URLSearchParams();

    if (params) {
      if (params.tipe && params.tipe !== 'semua') {
        query.append('tipe', params.tipe);
      }

      if (params.status && params.status !== 'semua') {
        query.append('status', params.status);
      }

      if (params.kategori && params.kategori !== 'Semua') {
        query.append('kategori', params.kategori);
      }

      if (params.lokasi && params.lokasi !== 'Semua') {
        query.append('lokasi', params.lokasi);
      }

      if (params.q) {
        query.append('q', params.q);
      }
    }

    const qs = query.toString()
      ? `?${query.toString()}`
      : '';

    return this.request(`/admin/reports${qs}`, { signal });
  }

  public async getReportDetail(
    id: string
  ): Promise<{ data: Report }> {
    return this.request(`/reports/${id}`);
  }

  public async createReport(
    formData: FormData
  ): Promise<{ data: Report; message: string }> {
    return this.request('/reports', {
      method: 'POST',
      body: formData,
    });
  }

  public async deleteReport(
    id: string
  ): Promise<{ message: string }> {
    return this.request(`/reports/${id}`, {
      method: 'DELETE',
    });
  }

  public async completeLostReport(
    id: string
  ): Promise<{ data: Report; message: string }> {
    return this.request(`/reports/${id}/complete`, {
      method: 'POST',
    });
  }

  // ==========================================
  // ADMIN REPORT ACTIONS
  // ==========================================

  public async verifyReport(
    id: string,
    approved: boolean,
    reason?: string
  ): Promise<{ data: Report; message: string }> {
    return this.request(`/reports/${id}/verify`, {
      method: 'POST',
      body: JSON.stringify({
        approved,
        alasan_penolakan: reason,
      }),
    });
  }

  public async receivePhysicalItem(
    id: string
  ): Promise<{ data: Report; message: string }> {
    return this.request(`/reports/${id}/receive-physical`, {
      method: 'POST',
    });
  }

  // ==========================================
  // CLAIMS
  // ==========================================

  public async getClaims(
    params?: { user_only?: boolean },
    signal?: AbortSignal
  ): Promise<{ data: Claim[] }> {
    const qs = params?.user_only
      ? '?user_only=true'
      : '';

    return this.request(`/claims${qs}`, { signal });
  }

  public async createClaim(payload: {
    report_id: string;
    alasan: string;
    jawaban_verifikasi: string;
    bukti_kepemilikan?: string;
  }): Promise<{ data: Claim; message: string }> {
    return this.request('/claims', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public async cancelClaim(
    claimId: string
  ): Promise<{ message: string }> {
    return this.request(`/claims/${claimId}/cancel`, {
      method: 'POST',
    });
  }

  public async processClaim(
    claimId: string,
    approved: boolean,
    reason?: string
  ): Promise<{ data: Claim; message: string }> {
    return this.request(`/claims/${claimId}/process`, {
      method: 'POST',
      body: JSON.stringify({
        approved,
        alasan_penolakan: reason,
      }),
    });
  }

  // ==========================================
  // HANDOVER / POSKO
  // ==========================================

  public async getHandovers(signal?: AbortSignal): Promise<{ data: ReturnRecord[] }> {
    return this.request('/handover', { signal });
  }

  public async completeHandover(payload: {
    report_id: string;
    claim_id: string;
    nama_pemilik: string;
    nomor_identitas: string;
    catatan?: string;
  }): Promise<{
    data: ReturnRecord;
    completed_lost_report_ids?: string[];
    message: string;
  }> {
    return this.request('/handover', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // ==========================================
  // NOTIFICATIONS
  // ==========================================

  public async getNotifications(signal?: AbortSignal): Promise<{
    unread_count: number;
    data: AppNotification[];
  }> {
    return this.request('/notifications', { signal });
  }

  public async markNotificationRead(
    id: string
  ): Promise<{ message: string }> {
    return this.request(`/notifications/${id}/read`, {
      method: 'POST',
    });
  }

  public async markAllNotificationsRead(): Promise<{ message: string }> {
    return this.request('/notifications/read-all', {
      method: 'POST',
    });
  }
}

export const api = new ApiClient();
