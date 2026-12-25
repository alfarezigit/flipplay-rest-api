import { ApiError, apiFetch, responseData } from './api.js';
import { bindLogoutButtons, protectCreatorPage } from './auth.js';
import { escapeHtml, fallbackCoverUrl, resolveCoverUrl, watchCoverImages } from './cover.js';
import { initTheme } from './theme.js';

initTheme();
if (protectCreatorPage()) {
  const form = document.querySelector('#content-form');
  const list = document.querySelector('#creator-content-list');
  const feedback = document.querySelector('#form-feedback');
  const submit = form.querySelector('[type="submit"]');
  const cancelEdit = document.querySelector('#cancel-edit');
  const fileInput = form.elements.file;
  let content = [];

  bindLogoutButtons();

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

    const originalLabel = submit.textContent;
    submit.disabled = true;
    submit.textContent = id ? 'Menyimpan...' : 'Mengunggah...';
    try {
      await apiFetch(id ? `/creator/media/${encodeURIComponent(id)}` : '/creator/media', {
        method: 'POST',
        body: data,
      });
      resetForm();
      await loadContent();
    } catch (error) {
      showError(error);
    } finally {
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
    if (deleteButton && window.confirm('Yakin ingin menghapus konten ini?')) {
      deleteButton.disabled = true;
      try {
        await apiFetch(`/creator/media/${encodeURIComponent(deleteButton.dataset.delete)}`, { method: 'DELETE' });
        await loadContent();
      } catch (error) {
        window.alert(error.message || 'Gagal menghapus konten.');
        deleteButton.disabled = false;
      }
    }
  });

  cancelEdit.addEventListener('click', resetForm);
  loadContent();
}
