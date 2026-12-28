import { apiFetch } from './api.js';

const TOKEN_KEY = 'token';
const ROLE_KEY = 'userRole';

export function getCurrentRole() {
  return localStorage.getItem(ROLE_KEY);
}

function userFromResponse(payload) {
  const user = payload?.user?.data || payload?.user || payload?.data?.user || {};
  return user;
}

function saveSession(payload) {
  if (!payload?.access_token) {
    throw new Error('API tidak mengembalikan token autentikasi.');
  }
  const user = userFromResponse(payload);
  const role = user.role;
  if (!['user', 'creator'].includes(role)) {
    throw new Error('Role akun tidak dikenali dari respons API.');
  }
  localStorage.setItem(TOKEN_KEY, payload.access_token);
  localStorage.setItem(ROLE_KEY, role);
}

export async function registerAccount(formData) {
  const payload = await apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify(formData),
    skipAuthRedirect: true,
  });
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
  return payload;
}

export async function loginAccount(credentials) {
  const payload = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
    skipAuthRedirect: true,
  });
  saveSession(payload);
  return payload;
}

export async function logout() {
  try {
    if (localStorage.getItem(TOKEN_KEY)) {
      await apiFetch('/auth/logout', { method: 'POST' });
    }
  } finally {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ROLE_KEY);
    window.location.href = 'login.html';
  }
}

export function showNotice(message) {
  if (!message) return;
  window.alert(message);
}

export function protectCreatorPage() {
  const token = localStorage.getItem(TOKEN_KEY);
  const role = localStorage.getItem(ROLE_KEY);

  if (!token) {
    sessionStorage.setItem('flipplayNotice', 'Silakan login untuk mengakses Creator Studio.');
    window.location.replace('login.html');
    return false;
  }
  if (role !== 'creator') {
    window.alert('Akses ditolak: Hanya Creator yang dapat mengakses Creator Studio');
    window.location.replace('index.html');
    return false;
  }
  return true;
}

export function bindLogoutButtons() {
  document.querySelectorAll('[data-logout]').forEach((button) => {
    button.addEventListener('click', async () => {
      button.disabled = true;
      try {
        await logout();
      } catch (error) {
        window.alert(error.message || 'Logout gagal.');
      } finally {
        button.disabled = false;
      }
    });
  });
}

export function initNavToggle() {
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('.nav-actions');
  if (!toggle || !nav || toggle.dataset.bound === 'true') return;

  toggle.dataset.bound = 'true';
  const closeMenu = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Buka menu navigasi');
  };

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a, button[data-logout]')) closeMenu();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
}

export function renderNavigation() {
  initNavToggle();
  const nav = document.querySelector('[data-auth-nav]');
  if (!nav) return;

  const token = localStorage.getItem(TOKEN_KEY);
  const role = getCurrentRole();
  if (token) {
    const roleLink = role === 'creator'
      ? '<a class="button button-outline" href="creator-studio.html">Creator Studio</a>'
      : role === 'user'
        ? '<a class="button button-outline" href="index.html#my-collection">Koleksi Saya</a>'
        : '';
    nav.innerHTML = `${roleLink}<button class="button button-primary" type="button" data-logout>Logout</button><button class="button button-outline" type="button" data-theme-toggle></button>`;
    bindLogoutButtons();
  } else {
    nav.innerHTML = '<a class="button button-outline" href="login.html">Login</a><a class="button button-primary" href="register.html">Register</a><button class="button button-outline" type="button" data-theme-toggle></button>';
  }
}

export function consumeNotice() {
  const message = sessionStorage.getItem('flipplayNotice');
  if (message) {
    sessionStorage.removeItem('flipplayNotice');
    showNotice(message);
  }
}

export function showFieldErrors(errors) {
  document.querySelectorAll('[data-error-for]').forEach((element) => {
    element.textContent = '';
  });
  Object.entries(errors || {}).forEach(([field, messages]) => {
    const output = [...document.querySelectorAll('[data-error-for]')]
      .find((element) => element.dataset.errorFor === field);
    if (output) output.textContent = Array.isArray(messages) ? messages[0] : String(messages);
  });
}
