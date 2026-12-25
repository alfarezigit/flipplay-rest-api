import { config } from './config.js';
import cityCover from '../covers/city.jpg';
import musicCover from '../covers/music.jpg';
import natureCover from '../covers/nature.jpg';
import oceanCover from '../covers/ocean.jpg';
import podcastCover from '../covers/podcast.jpg';

const coverTones = ['cover-tone-blue', 'cover-tone-orange', 'cover-tone-violet', 'cover-tone-teal'];
const coverPhotos = {
  city: cityCover,
  music: musicCover,
  nature: natureCover,
  ocean: oceanCover,
  podcast: podcastCover,
};

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function getTone(title) {
  const hash = [...String(title || 'flipplay')].reduce((total, character) => total + character.charCodeAt(0), 0);
  return coverTones[hash % coverTones.length];
}

function getPhotoType(item) {
  const details = `${item.title || ''} ${item.type || ''} ${item.genre || ''}`.toLowerCase();
  if (/podcast|news|radio/.test(details)) return 'podcast';
  if (/music|jazz|electronic|album/.test(details)) return 'music';
  if (/ocean|sea|blue planet|water/.test(details)) return 'ocean';
  if (/nature|earth|documentary|animation|adventure/.test(details)) return 'nature';
  return 'city';
}

export function fallbackCoverUrl(item) {
  return coverPhotos[getPhotoType(item)];
}

export function resolveCoverUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;

  try {
    const url = new URL(value, config.apiBaseUrl);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export function createCoverPlaceholder(item) {
  const title = item.title || 'FlipPlay';
  const cover = document.createElement('div');
  cover.className = `cover-placeholder cover-art ${getTone(title)}`;
  cover.setAttribute('role', 'img');
  cover.setAttribute('aria-label', `Sampul ilustrasi ${title}`);

  const brand = document.createElement('span');
  brand.className = 'cover-art-brand';
  brand.textContent = `FLIPPLAY ORIGINAL · ${item.type || 'MEDIA'}`;

  const symbol = document.createElement('span');
  symbol.className = 'cover-art-symbol';
  symbol.setAttribute('aria-hidden', 'true');
  symbol.textContent = '✦';

  const details = document.createElement('div');
  details.className = 'cover-art-details';

  const heading = document.createElement('strong');
  heading.className = 'cover-art-title';
  heading.textContent = title;

  const caption = document.createElement('span');
  caption.className = 'cover-art-caption';
  caption.textContent = [item.genre, item.release_year].filter(Boolean).join(' · ');

  details.append(heading, caption);
  cover.append(brand, symbol, details);
  return cover;
}

export function watchCoverImages(container, items) {
  container.querySelectorAll('[data-cover-index]').forEach((image) => {
    const replaceWithPlaceholder = () => {
      const item = items[Number(image.dataset.coverIndex)];
      if (item && image.isConnected) image.replaceWith(createCoverPlaceholder(item));
    };

    image.addEventListener('error', replaceWithPlaceholder, { once: true });
    if (image.complete && image.naturalWidth === 0) replaceWithPlaceholder();
  });
}

export { escapeHtml };
