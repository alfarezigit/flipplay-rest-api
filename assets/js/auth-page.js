import { ApiError } from './api.js';
import { loginAccount, registerAccount, showFieldErrors, consumeNotice, initNavToggle } from './auth.js';
import { initTheme } from './theme.js';

const form = document.querySelector('[data-auth-form]');
const feedback = document.querySelector('[data-form-feedback]');
const submit = form.querySelector('[type="submit"]');
const isRegister = form.dataset.authForm === 'register';

consumeNotice();
initTheme();
initNavToggle();

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  showFieldErrors({});
  feedback.textContent = '';

  if (!form.reportValidity()) return;

  const values = Object.fromEntries(new FormData(form).entries());
  const originalLabel = submit.textContent;
  submit.disabled = true;
  submit.textContent = isRegister ? 'Mendaftarkan...' : 'Memeriksa...';

  try {
    if (isRegister) {
      await registerAccount(values);
      sessionStorage.setItem('flipplayNotice', 'Akun berhasil didaftarkan. Silakan login dengan akun yang baru dibuat.');
      window.location.replace('login.html');
      return;
    }

    await loginAccount(values);
    window.location.replace('index.html');
  } catch (error) {
    if (error instanceof ApiError && error.status === 422) showFieldErrors(error.errors);
    feedback.textContent = error.message || 'Terjadi kesalahan. Silakan coba kembali.';
  } finally {
    submit.disabled = false;
    submit.textContent = originalLabel;
  }
});
