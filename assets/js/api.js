import { config } from './config.js';

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('userRole');
}

export async function apiFetch(endpoint, options = {}) {
  const { skipAuthRedirect = false, headers: suppliedHeaders = {}, ...requestOptions } = options;
  const headers = new Headers(suppliedHeaders);
  const token = localStorage.getItem('token');
  const isFormData = requestOptions.body instanceof FormData;

  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (requestOptions.body && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('Accept', 'application/json');

  let response;
  try {
    response = await fetch(`${config.apiBaseUrl}${endpoint}`, {
      ...requestOptions,
      headers,
    });
  } catch (error) {
    throw new ApiError('Tidak dapat terhubung ke API. Periksa server dan konfigurasi URL API.', 0);
  }

  const contentType = response.headers.get('content-type') || '';
  let payload = {};
  let invalidJson = false;
  if (contentType.includes('application/json')) {
    try {
      payload = await response.json();
    } catch {
      invalidJson = true;
    }
  }

  if (response.status === 401 && !skipAuthRedirect) {
    clearSession();
    window.alert('Sesi Anda telah berakhir, silakan login kembali');
    window.location.href = 'login.html';
    throw new ApiError(payload.message || 'Sesi tidak valid.', 401);
  }
  if (!response.ok) {
    const message = response.status === 422
      ? 'Periksa kembali data yang Anda masukkan.'
      : response.status === 403
        ? 'Akses ditolak.'
        : payload.message || `Permintaan gagal (HTTP ${response.status}).`;
    throw new ApiError(message, response.status, payload.errors || {});
  }
  if (invalidJson) throw new ApiError('API mengembalikan respons JSON yang tidak valid.', response.status);

  return payload;
}

export function responseData(payload) {
  return payload?.data ?? payload;
}
