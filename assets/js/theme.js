const THEME_KEY = 'flipplay-theme';

function readTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;

  document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
    const nextTheme = theme === 'dark' ? 'terang' : 'gelap';
    button.textContent = theme === 'dark' ? '☀️ Terang' : '🌙 Gelap';
    button.setAttribute('aria-label', `Aktifkan mode ${nextTheme}`);
    button.setAttribute('aria-pressed', String(theme === 'dark'));
  });
}

export function initTheme() {
  let theme = readTheme();
  applyTheme(theme);

  document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch {
        // The current page still changes theme when storage is unavailable.
      }
      applyTheme(theme);
    });
  });
}
