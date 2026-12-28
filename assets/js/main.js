import { apiFetch, responseData } from './api.js';
import { consumeNotice, getCurrentRole, renderNavigation } from './auth.js';
import { config } from './config.js';
import { escapeHtml, fallbackCoverUrl, resolveCoverUrl, watchCoverImages } from './cover.js';
import { initTheme } from './theme.js';

const grid = document.querySelector('#media-grid');
const loading = document.querySelector('#loading-state');
const errorBox = document.querySelector('#error-state');
const search = document.querySelector('#search-input');
const categoryFilters = document.querySelector('#category-filters');
const resultsCount = document.querySelector('#results-count');
const collectionSection = document.querySelector('#my-collection');
const collectionGrid = document.querySelector('#my-collection-grid');
const collectionLoading = document.querySelector('#my-collection-loading');
const collectionError = document.querySelector('#my-collection-error');
const collectionFeedback = document.querySelector('#collection-feedback');
let media = [];
let collection = [];
let collectionReady = false;
let selectedType = 'all';

function isCollectionUser() {
  return localStorage.getItem('token') && getCurrentRole() === 'user';
}

function renderCard(item, index, collectionActionMode = null) {
  const coverUrl = resolveCoverUrl(item.file_url) || fallbackCoverUrl(item);
  const cover = `<img data-cover-index="${index}" src="${escapeHtml(coverUrl)}" alt="Sampul ${escapeHtml(item.title)}" loading="lazy">`;
  const isSaved = collection.some((savedItem) => String(savedItem.id) === String(item.id));
  const collectionAction = collectionActionMode === 'add'
    ? `<div class="collection-actions"><button class="button ${isSaved ? 'button-outline' : 'button-primary'}" type="button" aria-label="${isSaved ? 'Konten sudah tersimpan' : `Tambahkan ${escapeHtml(item.title || 'konten')} ke koleksi`}" data-add-to-collection="${escapeHtml(item.id)}" ${isSaved || !collectionReady ? 'disabled' : ''}>${isSaved ? 'Tersimpan' : collectionReady ? 'Tambah ke Koleksi' : 'Memuat koleksi...'}</button></div>`
    : collectionActionMode === 'remove'
      ? `<div class="collection-actions"><button class="button button-danger" type="button" aria-label="Hapus ${escapeHtml(item.title || 'konten')} dari favorit" data-remove-from-collection="${escapeHtml(item.id)}">Hapus dari Favorit</button></div>`
      : '';

  return `<article class="content-card">
    <div class="content-cover">${cover}</div>
    <div class="content-info">
      <div class="content-tags"><span>${escapeHtml(item.type || 'Media')}</span><span>${escapeHtml(item.release_year || '')}</span></div>
      <h2>${escapeHtml(item.title || 'Tanpa judul')}</h2>
      <p class="genre">${escapeHtml(item.genre || 'Genre belum ditentukan')}</p>
      <p class="description">${escapeHtml(item.description || 'Belum ada deskripsi untuk konten ini.')}</p>
      ${collectionAction}
    </div>
  </article>`;
}

function render() {
  const query = search.value.trim().toLocaleLowerCase();
  const filtered = media.filter((item) =>
    (selectedType === 'all' || item.type === selectedType)
    && `${item.title || ''} ${item.description || ''} ${item.genre || ''}`.toLocaleLowerCase().includes(query));
  resultsCount.textContent = `${filtered.length} konten`;

  if (!filtered.length) {
    grid.innerHTML = '<div class="state-card"><h2>Belum ada konten yang cocok</h2><p>Coba kata kunci lain atau kembali lagi nanti.</p></div>';
    return;
  }

  grid.innerHTML = filtered.map((item, index) => renderCard(item, index, isCollectionUser() ? 'add' : null)).join('');
  watchCoverImages(grid, filtered);
}

function renderCollection() {
  if (!collection.length) {
    collectionGrid.innerHTML = '<div class="state-card"><h2>Koleksi masih kosong</h2><p>Tambahkan konten dari feed untuk melihatnya di sini.</p></div>';
    return;
  }

  collectionGrid.innerHTML = collection.map((item, index) => renderCard(item, index, 'remove')).join('');
  watchCoverImages(collectionGrid, collection);
}

function renderCategoryFilters() {
  const types = [...new Set(media.map((item) => item.type).filter(Boolean))];
  categoryFilters.innerHTML = [
    '<button class="filter-chip is-active" type="button" data-type-filter="all" aria-pressed="true">Semua</button>',
    ...types.map((type) => `<button class="filter-chip" type="button" data-type-filter="${escapeHtml(type)}" aria-pressed="false">${escapeHtml(type)}</button>`),
  ].join('');
}

async function loadCollection() {
  collectionLoading.hidden = false;
  collectionError.hidden = true;
  collectionGrid.innerHTML = '';
  try {
    const result = responseData(await apiFetch('/me/collection'));
    collection = Array.isArray(result) ? result : [];
    collectionReady = true;
    renderCollection();
    render();
  } catch (error) {
    collectionError.hidden = false;
    collectionError.querySelector('[data-collection-error-message]').textContent = error.message || 'Gagal memuat koleksi.';
  } finally {
    collectionLoading.hidden = true;
  }
}

async function loadMedia() {
  loading.hidden = false;
  errorBox.hidden = true;
  grid.innerHTML = '';
  try {
    const result = responseData(await apiFetch('/media'));
    media = Array.isArray(result) ? result : [];
    renderCategoryFilters();
    render();
  } catch (error) {
    errorBox.hidden = false;
    errorBox.querySelector('[data-error-message]').textContent = error.message || 'Gagal memuat konten.';
  } finally {
    loading.hidden = true;
  }
}

renderNavigation();
initTheme();
consumeNotice();
const apiLink = document.querySelector('[data-api-link]');
apiLink.href = `${config.apiBaseUrl}/media`;
apiLink.textContent = `${config.apiBaseUrl}/media`;
search.addEventListener('input', render);
categoryFilters.addEventListener('click', (event) => {
  const button = event.target.closest('[data-type-filter]');
  if (!button) return;
  selectedType = button.dataset.typeFilter;
  categoryFilters.querySelectorAll('[data-type-filter]').forEach((filter) => {
    const active = filter === button;
    filter.classList.toggle('is-active', active);
    filter.setAttribute('aria-pressed', String(active));
  });
  render();
});
document.querySelector('#retry-btn').addEventListener('click', loadMedia);
grid.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-add-to-collection]');
  if (!button || button.disabled || !isCollectionUser()) return;

  button.disabled = true;
  button.textContent = 'Menyimpan...';
  collectionFeedback.textContent = '';
  try {
    const savedMedia = responseData(await apiFetch('/me/collection', {
      method: 'POST',
      body: JSON.stringify({ media_id: Number(button.dataset.addToCollection) }),
    }));
    collection.push(savedMedia);
    renderCollection();
    render();
    collectionFeedback.textContent = 'Konten berhasil ditambahkan ke koleksi.';
  } catch (error) {
    collectionFeedback.textContent = error.message || 'Konten gagal ditambahkan ke koleksi.';
    button.disabled = false;
    button.textContent = 'Tambah ke Koleksi';
  }
});
collectionGrid.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-remove-from-collection]');
  if (!button || button.disabled || !isCollectionUser()) return;

  button.disabled = true;
  button.textContent = 'Menghapus...';
  collectionFeedback.textContent = '';
  try {
    await apiFetch(`/me/collection/${encodeURIComponent(button.dataset.removeFromCollection)}`, {
      method: 'DELETE',
    });
    collection = collection.filter((item) => String(item.id) !== String(button.dataset.removeFromCollection));
    renderCollection();
    render();
    collectionFeedback.textContent = 'Konten berhasil dihapus dari favorit.';
  } catch (error) {
    collectionFeedback.textContent = error.message || 'Konten gagal dihapus dari favorit.';
    button.disabled = false;
    button.textContent = 'Hapus dari Favorit';
  }
});
document.querySelector('#retry-collection-btn').addEventListener('click', loadCollection);

if (isCollectionUser()) {
  collectionSection.hidden = false;
  loadCollection();
}

const contactForm = document.querySelector('#contact-form');
if (contactForm) {
  const contactFeedback = document.querySelector('#contact-feedback');
  const submitBtn = contactForm.querySelector('[type="submit"]');
  const setContactError = (field, message) => {
    const el = contactForm.querySelector(`[data-contact-error="${field}"]`);
    if (el) el.textContent = message;
  };

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    setContactError('name', '');
    setContactError('email', '');
    setContactError('message', '');
    if (contactFeedback) contactFeedback.textContent = '';

    const name = contactForm.elements.name.value.trim();
    const email = contactForm.elements.email.value.trim();
    const message = contactForm.elements.message.value.trim();
    let valid = true;

    if (!name) {
      setContactError('name', 'Nama wajib diisi.');
      valid = false;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setContactError('email', 'Masukkan alamat email yang valid.');
      valid = false;
    }
    if (!message || message.length < 5) {
      setContactError('message', 'Pesan minimal 5 karakter.');
      valid = false;
    }

    if (!valid) return;

    const originalLabel = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Mengirim pesan...';

    const showWebNotification = (title, text) => {
      document.querySelectorAll('.web-toast').forEach((el) => el.remove());
      const toast = document.createElement('div');
      toast.className = 'web-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.innerHTML = `
        <span class="web-toast-icon" aria-hidden="true">✓</span>
        <div class="web-toast-copy">
          <strong>${escapeHtml(title)}</strong>
          <p>${escapeHtml(text)}</p>
        </div>
        <button class="web-toast-close" type="button" aria-label="Tutup notifikasi">×</button>
      `;
      const removeToast = () => toast.remove();
      toast.querySelector('.web-toast-close')?.addEventListener('click', removeToast);
      document.body.appendChild(toast);
      window.setTimeout(removeToast, 4500);
    };

    window.setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
      contactForm.reset();
      const successText = `Terima kasih, ${name}! Pesan Anda telah diterima.`;
      if (contactFeedback) {
        contactFeedback.textContent = successText;
      }
      showWebNotification('Pesan Berhasil Terkirim', successText);
    }, 1500);
  });
}

loadMedia();
