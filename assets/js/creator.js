import { ApiError, apiFetch, responseData } from './api.js';
import { bindLogoutButtons, initNavToggle, protectCreatorPage } from './auth.js';
import { escapeHtml, fallbackCoverUrl, resolveCoverUrl, watchCoverImages } from './cover.js';
import { initTheme } from './theme.js';

initTheme();
initNavToggle();
if (protectCreatorPage()) {
  const form = document.querySelector('#content-form');
  const list = document.querySelector('#creator-content-list');
  const feedback = document.querySelector('#form-feedback');
  const submit = form.querySelector('[type="submit"]');
  const cancelEdit = document.querySelector('#cancel-edit');
  const userCollectionsList = document.querySelector('#user-collections-list');
  const userCollectionsCount = document.querySelector('#user-collections-count');
  const fileInput = form.elements.file;
  const UPLOAD_LOADING_MS = 3000;
  let content = [];

  bindLogoutButtons();

  function createLoadingOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'studio-overlay';
    overlay.hidden = true;
    overlay.setAttribute('role', 'status');
    overlay.setAttribute('aria-live', 'polite');
    overlay.innerHTML = `
      <div class="studio-loading-card">
        <span class="spinner" aria-hidden="true"></span>
        <h3 data-loading-title>Memproses...</h3>
        <p data-loading-subtitle>Mohon tunggu sebentar...</p>
        <div class="loading-progress" aria-hidden="true">
          <div class="loading-progress-bar" data-loading-bar></div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    return overlay;
  }

  const loadingOverlay = createLoadingOverlay();
  const loadingTitle = loadingOverlay.querySelector('[data-loading-title]');
  const loadingSubtitle = loadingOverlay.querySelector('[data-loading-subtitle]');
  const loadingBar = loadingOverlay.querySelector('[data-loading-bar]');

  function waitWithLoading(title, durationMs) {
    loadingTitle.textContent = title;
    loadingBar.style.width = '0%';
    loadingOverlay.hidden = false;

    const totalSeconds = Math.ceil(durationMs / 1000);
    const start = Date.now();

    return new Promise((resolve) => {
      const updateProgress = () => {
        const elapsed = Date.now() - start;
        const progress = Math.min(100, (elapsed / durationMs) * 100);
        const remaining = Math.max(0, Math.ceil((durationMs - elapsed) / 1000));
        loadingBar.style.width = `${progress}%`;
        loadingSubtitle.textContent = remaining > 0
          ? `Menyimpan data ke server (${remaining} detik)...`
          : 'Menyelesaikan...';
      };

      updateProgress();
      const interval = window.setInterval(updateProgress, 200);
      window.setTimeout(() => {
        window.clearInterval(interval);
        loadingBar.style.width = '100%';
        resolve();
      }, durationMs);
    });
  }

  function hideLoadingOverlay() {
    loadingOverlay.hidden = true;
    loadingBar.style.width = '0%';
  }

  function showInPageModal({ title, message, confirmText = 'Ya, Hapus', cancelText = 'Batal', showCancel = true, confirmVariant = 'button-danger' }) {
    return new Promise((resolve) => {
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop';
      backdrop.innerHTML = `
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <h3 id="modal-title">${escapeHtml(title)}</h3>
          <p>${escapeHtml(message)}</p>
          <div class="modal-actions">
            ${showCancel ? `<button class="button button-outline" type="button" data-modal-cancel>${escapeHtml(cancelText)}</button>` : ''}
            <button class="button ${confirmVariant}" type="button" data-modal-confirm>${escapeHtml(confirmText)}</button>
          </div>
        </div>
      `;

      const close = (result) => {
        window.removeEventListener('keydown', onKeyDown);
        backdrop.remove();
        resolve(result);
      };

      const onKeyDown = (event) => {
        if (event.key === 'Escape') close(false);
      };

      backdrop.addEventListener('click', (event) => {
        if (event.target === backdrop) close(false);
        if (event.target.closest('[data-modal-cancel]')) close(false);
        if (event.target.closest('[data-modal-confirm]')) close(true);
      });

      window.addEventListener('keydown', onKeyDown);
      document.body.appendChild(backdrop);
      const confirmBtn = backdrop.querySelector('[data-modal-confirm]');
      confirmBtn?.focus();
    });
  }

  function fieldErrors(errors) {
    document.querySelectorAll('[data-error-for]').forEach((element) => { element.textContent = ''; });
    Object.entries(errors || {}).forEach(([field, messages]) => {
      const output = [...document.querySelectorAll('[data-error-for]')]
        .find((element) => element.dataset.errorFor === field);
      if (output) output.textContent = Array.isArray(messages) ? messages[0] : String(messages);
    });
  }

  function showError(error) {
    if (error instanceof ApiError && error.status === 422) fieldErrors(error.errors);
    feedback.textContent = error.message || 'Terjadi kesalahan.';
  }

  async function loadContent() {
    list.innerHTML = '<div class="state-card" role="status">Memuat konten...</div>';
    try {
      const result = responseData(await apiFetch('/creator/media'));
      content = Array.isArray(result) ? result : [];
      renderContent();
    } catch (error) {
      list.innerHTML = `<div class="state-card error-message">${escapeHtml(error.message || 'Gagal memuat konten.')}</div>`;
    }
  }

  function renderContent() {
    if (!content.length) {
      list.innerHTML = '<div class="state-card"><h2>Belum ada konten</h2><p>Gunakan formulir untuk menambahkan konten pertama Anda.</p></div>';
      return;
    }
    list.innerHTML = content.map((item, index) => {
      const coverUrl = resolveCoverUrl(item.file_url) || fallbackCoverUrl(item);
      const image = `<img data-cover-index="${index}" src="${escapeHtml(coverUrl)}" alt="Sampul ${escapeHtml(item.title)}" loading="lazy">`;
      return `<article class="creator-card">
        <div class="creator-cover">${image}</div>
        <div class="creator-card-copy"><div class="content-tags"><span>${escapeHtml(item.type)}</span><span>${escapeHtml(item.release_year)}</span></div>
          <h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.genre)}</p><p class="description">${escapeHtml(item.description || 'Tidak ada deskripsi.')}</p>
          <div class="card-actions"><button class="button button-outline" type="button" data-edit="${escapeHtml(item.id)}">Edit</button><button class="button button-danger" type="button" data-delete="${escapeHtml(item.id)}">Hapus</button></div>
        </div>
      </article>`;
    }).join('');
    watchCoverImages(list, content);
  }

  function resetForm() {
    form.reset();
    form.elements.id.value = '';
    form.elements.file.required = true;
    cancelEdit.hidden = true;
    submit.textContent = 'Tambah Konten';
    fieldErrors({});
    feedback.textContent = '';
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    fieldErrors({});
    feedback.textContent = '';
    if (!form.reportValidity()) return;

    const selectedFile = fileInput.files[0];
    if (selectedFile && selectedFile.size > 2 * 1024 * 1024) {
      fieldErrors({ file: ['Ukuran cover maksimal 2 MB.'] });
      return;
    }

    const id = form.elements.id.value;
    const data = new FormData(form);
    data.delete('id');
    if (!fileInput.files.length) data.delete('file');
    if (id) data.set('_method', 'PATCH');

    submit.disabled = true;
    submit.textContent = id ? 'Menyimpan...' : 'Mengunggah...';
    const loadingLabel = id ? 'Menyimpan Perubahan...' : 'Mengunggah Konten...';
    try {
      await Promise.all([
        apiFetch(id ? `/creator/media/${encodeURIComponent(id)}` : '/creator/media', {
          method: 'POST',
          body: data,
        }),
        waitWithLoading(loadingLabel, UPLOAD_LOADING_MS),
      ]);
      resetForm();
      await loadContent();
    } catch (error) {
      showError(error);
    } finally {
      hideLoadingOverlay();
      submit.disabled = false;
      submit.textContent = form.elements.id.value ? 'Simpan Perubahan' : 'Tambah Konten';
    }
  });

  list.addEventListener('click', async (event) => {
    const editButton = event.target.closest('[data-edit]');
    const deleteButton = event.target.closest('[data-delete]');
    if (editButton) {
      const item = content.find((entry) => String(entry.id) === editButton.dataset.edit);
      if (!item) return;
      form.elements.id.value = item.id;
      form.elements.title.value = item.title || '';
      form.elements.type.value = item.type || '';
      form.elements.genre.value = item.genre || '';
      form.elements.release_year.value = item.release_year || '';
      form.elements.description.value = item.description || '';
      fileInput.required = false;
      cancelEdit.hidden = false;
      submit.textContent = 'Simpan Perubahan';
      feedback.textContent = 'Pilih cover baru jika ingin mengganti cover yang saat ini digunakan.';
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (deleteButton) {
      const item = content.find((entry) => String(entry.id) === deleteButton.dataset.delete);
      const itemTitle = item?.title ? `"${item.title}"` : 'konten ini';
      const confirmed = await showInPageModal({
        title: 'Hapus Konten?',
        message: `Yakin ingin menghapus ${itemTitle}? Tindakan ini tidak dapat dibatalkan.`,
        confirmText: 'Ya, Hapus',
        cancelText: 'Batal',
      });
      if (!confirmed) return;

      deleteButton.disabled = true;
      try {
        await apiFetch(`/creator/media/${encodeURIComponent(deleteButton.dataset.delete)}`, { method: 'DELETE' });
        await loadContent();
      } catch (error) {
        await showInPageModal({
          title: 'Gagal Menghapus',
          message: error.message || 'Gagal menghapus konten.',
          confirmText: 'Tutup',
          showCancel: false,
          confirmVariant: 'button-primary',
        });
        deleteButton.disabled = false;
      }
    }
  });

  cancelEdit.addEventListener('click', resetForm);
  loadContent();

  async function loadAllUserCollections() {
    if (!userCollectionsList) return;
    userCollectionsList.innerHTML = '<div class="state-card loading" role="status"><span class="spinner" aria-hidden="true"></span>Memuat koleksi user...</div>';
    try {
      const result = responseData(await apiFetch('/users'));
      const users = (Array.isArray(result) ? result : []).filter((u) => u.role === 'user');
      if (userCollectionsCount) userCollectionsCount.textContent = `${users.length} user`;
      if (!users.length) {
        userCollectionsList.innerHTML = '<div class="state-card"><h2>Belum ada user</h2><p>Belum ada akun user yang terdaftar.</p></div>';
        return;
      }

      const allCollectionItems = [];
      userCollectionsList.innerHTML = users.map((user) => {
        const items = Array.isArray(user.collection) ? user.collection : [];
        const itemsHtml = items.length
          ? `<div class="user-collection-items">${items.map((item) => {
              const coverIndex = allCollectionItems.length;
              allCollectionItems.push(item);
              const coverUrl = resolveCoverUrl(item.file_url) || fallbackCoverUrl(item);
              return `<div class="user-collection-item">
                <img data-cover-index="${coverIndex}" src="${escapeHtml(coverUrl)}" alt="Sampul ${escapeHtml(item.title)}" loading="lazy">
                <div class="user-collection-item-copy">
                  <strong>${escapeHtml(item.title || 'Tanpa judul')}</strong>
                  <span>${escapeHtml(item.type || 'Media')} · ${escapeHtml(item.release_year || '-')}</span>
                </div>
              </div>`;
            }).join('')}</div>`
          : '<p class="user-collection-empty">Belum ada media yang disimpan oleh pengguna ini.</p>';

        return `<article class="user-collection-group">
          <div class="user-collection-header">
            <div>
              <h3>${escapeHtml(user.name || 'User')}</h3>
              <p class="user-collection-meta">${escapeHtml(user.email || '')}</p>
            </div>
            <span class="results-count">${items.length} tersimpan</span>
          </div>
          ${itemsHtml}
        </article>`;
      }).join('');

      watchCoverImages(userCollectionsList, allCollectionItems);
    } catch (error) {
      if (userCollectionsCount) userCollectionsCount.textContent = 'Gagal memuat';
      userCollectionsList.innerHTML = `<div class="state-card error-message">${escapeHtml(error.message || 'Gagal memuat koleksi user.')}</div>`;
    }
  }

  loadAllUserCollections();
}
