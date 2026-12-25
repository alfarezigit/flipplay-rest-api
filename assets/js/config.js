const viteEnv = import.meta.env || {};
const configuredBaseUrl = viteEnv.VITE_API_BASE_URL || window.FLIPPLAY_CONFIG?.apiBaseUrl;
const isLocalHost = ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
const localApiUrl = new URL(window.location.origin);
localApiUrl.port = '8000';
localApiUrl.pathname = '/api';
const defaultBaseUrl = isLocalHost ? localApiUrl.toString().replace(/\/$/, '') : `${window.location.origin}/api`;
const baseUrl = (configuredBaseUrl || defaultBaseUrl).replace(/\/+$/, '');

export const config = Object.freeze({
  apiBaseUrl: /\/api$/i.test(baseUrl) ? baseUrl : `${baseUrl}/api`,
});
