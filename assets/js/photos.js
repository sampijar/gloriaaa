/*
  How to add photos:
  Just drop image files into the /photos folder named 1, 2, 3, ...
  (e.g. photos/1.jpg, photos/2.png, photos/3.jpeg) and commit/push.
  This script checks numbers 1 through MAX_PHOTOS against a few common
  extensions and uses whichever ones actually exist — no code changes,
  no editing an array by hand. Gaps are fine (missing numbers are skipped).
*/
(function () {
  const MAX_PHOTOS = 40;
  const EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

  function tryLoad(index) {
    return new Promise((resolve) => {
      let i = 0;
      function attempt() {
        if (i >= EXTENSIONS.length) return resolve(null);
        const src = `photos/${index}.${EXTENSIONS[i]}`;
        const img = new Image();
        img.onload = () => resolve(src);
        img.onerror = () => { i++; attempt(); };
        img.src = src;
      }
      attempt();
    });
  }

  window.loadMemoryPhotos = async function loadMemoryPhotos() {
    const checks = [];
    for (let n = 1; n <= MAX_PHOTOS; n++) checks.push(tryLoad(n));
    const results = await Promise.all(checks);
    return results.filter(Boolean);
  };
})();
