(function () {
  const heroPhotosEl = document.getElementById('heroPhotos');
  const galleryEl = document.getElementById('gallery');
  const galleryEmptyEl = document.getElementById('galleryEmpty');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const scrollCue = document.getElementById('scrollCue');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Rough positions around the horizon, as % of viewport (x, y).
  // Kept off-center so it reads as scattered rather than gridded.
  const HERO_SLOTS = [
    { x: 14, y: 46 }, { x: 24, y: 58 }, { x: 76, y: 44 },
    { x: 84, y: 60 }, { x: 8, y: 66 }, { x: 92, y: 52 },
    { x: 34, y: 66 }, { x: 66, y: 62 },
  ];

  function placeHeroPhotos(urls) {
    const slots = HERO_SLOTS.slice(0, urls.length);
    slots.forEach((slot, i) => {
      const wrap = document.createElement('div');
      wrap.className = 'hero-photo';
      wrap.style.left = slot.x + '%';
      wrap.style.top = slot.y + '%';
      wrap.style.setProperty('--delay', (1.1 + i * 0.18) + 's');
      const img = document.createElement('img');
      img.src = urls[i];
      img.alt = '';
      img.loading = 'lazy';
      wrap.appendChild(img);
      heroPhotosEl.appendChild(wrap);
    });
  }

  function buildGallery(urls) {
    if (!urls.length) return; // keep the placeholder message
    galleryEmptyEl.remove();
    urls.forEach((src) => {
      const fig = document.createElement('figure');
      fig.className = 'gallery-item';
      const img = document.createElement('img');
      img.src = src;
      img.alt = 'Kenangan';
      img.loading = 'lazy';
      fig.appendChild(img);
      fig.addEventListener('click', () => openLightbox(src));
      galleryEl.appendChild(fig);
    });
  }

  function openLightbox(src) {
    lightboxImg.src = src;
    lightbox.classList.add('is-open');
  }
  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightboxImg.src = '';
  }
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

  scrollCue.addEventListener('click', () => {
    document.getElementById('gallery-section').scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  });

  if (typeof loadMemoryPhotos === 'function') {
    loadMemoryPhotos().then((urls) => {
      placeHeroPhotos(urls.slice(0, HERO_SLOTS.length));
      buildGallery(urls);
    });
  }
})();
