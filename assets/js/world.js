/*
  Particle "world": a small planet rising out of a sea of light.
  Pure decoration behind the hero text — kept self-contained so it
  can be swapped out without touching anything else on the page.
*/
(function () {
  const canvas = document.getElementById('world');
  if (!canvas || typeof THREE === 'undefined') return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmall = window.innerWidth < 640;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 1.15, 6.2);
  camera.lookAt(0, 0.4, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  // ---------- starfield ----------
  const starCount = isSmall ? 900 : 1800;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 20 + Math.random() * 30;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1) * 0.6; // bias upward
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = Math.abs(r * Math.cos(phi)) * 0.6 + 1;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 4;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.045,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // ---------- planet (rose-red particle sphere, mostly below the horizon) ----------
  const planetCount = isSmall ? 2200 : 4200;
  const planetGeo = new THREE.BufferGeometry();
  const planetPos = new Float32Array(planetCount * 3);
  const planetRadius = 2.6;
  for (let i = 0; i < planetCount; i++) {
    // Fibonacci sphere for even distribution
    const t = i / planetCount;
    const inclination = Math.acos(1 - 2 * t);
    const azimuth = Math.PI * (1 + Math.sqrt(5)) * i;
    const jitter = 1 + (Math.random() - 0.5) * 0.03;
    const r = planetRadius * jitter;
    planetPos[i * 3] = r * Math.sin(inclination) * Math.cos(azimuth);
    planetPos[i * 3 + 1] = r * Math.cos(inclination) - 2.55;
    planetPos[i * 3 + 2] = r * Math.sin(inclination) * Math.sin(azimuth) - 1.2;
  }
  planetGeo.setAttribute('position', new THREE.BufferAttribute(planetPos, 3));
  const planetMat = new THREE.PointsMaterial({
    color: 0xff5468,
    size: 0.028,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const planet = new THREE.Points(planetGeo, planetMat);
  scene.add(planet);

  // ---------- sea: a wide disc of particles sitting at the horizon line ----------
  const seaCount = isSmall ? 2800 : 5200;
  const seaGeo = new THREE.BufferGeometry();
  const seaPos = new Float32Array(seaCount * 3);
  for (let i = 0; i < seaCount; i++) {
    const r = Math.sqrt(Math.random()) * 6.2;
    const angle = Math.random() * Math.PI * 2;
    seaPos[i * 3] = Math.cos(angle) * r;
    seaPos[i * 3 + 1] = (Math.random() - 0.5) * 0.18;
    seaPos[i * 3 + 2] = Math.sin(angle) * r * 0.55 - 1.2;
  }
  seaGeo.setAttribute('position', new THREE.BufferAttribute(seaPos, 3));
  const seaMat = new THREE.PointsMaterial({
    color: 0xc9d3ff,
    size: 0.026,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const sea = new THREE.Points(seaGeo, seaMat);
  scene.add(sea);

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', onResize);

  let start = null;
  function tick(ts) {
    if (start === null) start = ts;
    const t = (ts - start) / 1000;

    planet.rotation.y = t * 0.05;
    stars.rotation.y = t * 0.01;
    sea.rotation.y = Math.sin(t * 0.05) * 0.03;

    renderer.render(scene, camera);
    if (!reduceMotion) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
  if (reduceMotion) {
    // render a second frame slightly later so initial layout settles, then stop
    setTimeout(() => renderer.render(scene, camera), 300);
  }
})();
