/* =========================================================
   MINA HABEEB — PORTFOLIO
   main.js
   ========================================================= */

/* ---------- Preloader ---------- */
window.addEventListener('load', () => {
  const pre = document.getElementById('preloader');
  setTimeout(() => pre.classList.add('is-hidden'), 500);
});

/* ---------- Nav: scroll state + mobile burger ---------- */
const nav = document.getElementById('nav');
const burger = document.getElementById('navBurger');
const navLinks = document.querySelector('.nav__links');

window.addEventListener('scroll', () => {
  nav.classList.toggle('is-scrolled', window.scrollY > 40);
}, { passive: true });

burger.addEventListener('click', () => {
  document.body.classList.toggle('nav-open');
  navLinks.classList.toggle('is-open');
});

navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    document.body.classList.remove('nav-open');
    navLinks.classList.remove('is-open');
  });
});

/* ---------- Scroll reveal ---------- */
const revealTargets = document.querySelectorAll(
  '.timeline__item, .skill-card, .project-card, .service-card, .contact-link, .section__head'
);
revealTargets.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(28px)';
  el.style.transition = 'opacity .7s cubic-bezier(.16,.84,.24,1), transform .7s cubic-bezier(.16,.84,.24,1)';
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const delay = (i % 3) * 90;
      setTimeout(() => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }, delay);
      revealObserver.unobserve(el);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

revealTargets.forEach(el => revealObserver.observe(el));

/* ---------- 3D Tilt on cards ---------- */
const tiltEls = document.querySelectorAll('.tilt');
const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!isCoarsePointer && !reducedMotion) {
  tiltEls.forEach(el => {
    let bounds;
    const strength = 10;

    const onEnter = () => { bounds = el.getBoundingClientRect(); };

    const onMove = (e) => {
      if (!bounds) bounds = el.getBoundingClientRect();
      const x = (e.clientX - bounds.left) / bounds.width - 0.5;
      const y = (e.clientY - bounds.top) / bounds.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * strength}deg) rotateX(${-y * strength}deg) translateZ(6px)`;
    };

    const onLeave = () => {
      el.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) translateZ(0)';
    };

    el.addEventListener('mouseenter', onEnter);
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
  });
}

/* ---------- Magnetic button glow ---------- */
document.querySelectorAll('.btn').forEach(btn => {
  const glow = document.createElement('span');
  glow.className = 'btn__glow';
  btn.appendChild(glow);
  btn.addEventListener('mousemove', (e) => {
    const b = btn.getBoundingClientRect();
    glow.style.left = (e.clientX - b.left) + 'px';
    glow.style.top = (e.clientY - b.top) + 'px';
  });
});

/* ---------- Language toggle (EN / AR) ---------- */
(function initLangToggle() {
  const toggle = document.getElementById('langToggle');
  if (!toggle) return;
  const opts = toggle.querySelectorAll('.lang-toggle__opt');
  const htmlEl = document.documentElement;

  function applyLang(lang) {
    document.querySelectorAll('[data-ar], [data-ar-html]').forEach(el => {
      if (lang === 'ar') {
        if (el.hasAttribute('data-ar-html')) {
          if (!el.dataset.enHtml) el.dataset.enHtml = el.innerHTML;
          el.innerHTML = el.getAttribute('data-ar-html');
        } else {
          if (!el.dataset.en) el.dataset.en = el.textContent;
          el.textContent = el.getAttribute('data-ar');
        }
      } else {
        if (el.hasAttribute('data-ar-html')) {
          if (el.dataset.enHtml) el.innerHTML = el.dataset.enHtml;
        } else {
          if (el.dataset.en) el.textContent = el.dataset.en;
        }
      }
    });

    htmlEl.setAttribute('lang', lang === 'ar' ? 'ar' : 'en');
    htmlEl.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    opts.forEach(o => o.classList.toggle('is-active', o.dataset.lang === lang));
  }

  toggle.addEventListener('click', () => {
    const current = htmlEl.getAttribute('lang') === 'ar' ? 'ar' : 'en';
    applyLang(current === 'ar' ? 'en' : 'ar');
  });
})();

/* =========================================================
   THREE.JS — Interactive Web / Particle Network Background
   ========================================================= */
(function initWebScene() {
  const canvas = document.getElementById('web-canvas');
  if (!window.THREE || !canvas) return;
  if (reducedMotion) { canvas.style.display = 'none'; return; }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000);
  camera.position.z = 600;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  /* --- Particle field --- */
  const COUNT = isCoarsePointer ? 90 : 170;
  const RADIUS = 900;
  const positions = new Float32Array(COUNT * 3);
  const velocities = [];

  for (let i = 0; i < COUNT; i++) {
    const x = (Math.random() - 0.5) * RADIUS;
    const y = (Math.random() - 0.5) * RADIUS * 0.7;
    const z = (Math.random() - 0.5) * 600 - 100;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    velocities.push({
      x: (Math.random() - 0.5) * 0.15,
      y: (Math.random() - 0.5) * 0.15,
      z: (Math.random() - 0.5) * 0.1
    });
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const particleMat = new THREE.PointsMaterial({
    color: 0x00e8ff,
    size: 3.2,
    transparent: true,
    opacity: 0.75,
    sizeAttenuation: true
  });
  const points = new THREE.Points(particleGeo, particleMat);
  scene.add(points);

  /* --- Web connector lines (built + updated each frame) --- */
  const MAX_LINKS = COUNT * 6;
  const linePositions = new Float32Array(MAX_LINKS * 2 * 3);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));

  const lineMat = new THREE.LineBasicMaterial({
    color: 0x8b5cf6,
    transparent: true,
    opacity: 0.18
  });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(lines);

  const LINK_DIST = 150;

  /* --- Mouse parallax --- */
  const mouse = { x: 0, y: 0 };
  const targetRot = { x: 0, y: 0 };
  window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    targetRot.y = mouse.x * 0.25;
    targetRot.x = mouse.y * 0.15;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);

    const posAttr = particleGeo.attributes.position;
    for (let i = 0; i < COUNT; i++) {
      posAttr.array[i * 3]     += velocities[i].x;
      posAttr.array[i * 3 + 1] += velocities[i].y;
      posAttr.array[i * 3 + 2] += velocities[i].z;

      if (Math.abs(posAttr.array[i * 3]) > RADIUS / 2) velocities[i].x *= -1;
      if (Math.abs(posAttr.array[i * 3 + 1]) > RADIUS * 0.35) velocities[i].y *= -1;
      if (Math.abs(posAttr.array[i * 3 + 2]) > 350) velocities[i].z *= -1;
    }
    posAttr.needsUpdate = true;

    /* rebuild links between near particles (throttled by distance check) */
    let linkIdx = 0;
    for (let i = 0; i < COUNT && linkIdx < MAX_LINKS; i++) {
      for (let j = i + 1; j < COUNT && linkIdx < MAX_LINKS; j++) {
        const dx = posAttr.array[i * 3] - posAttr.array[j * 3];
        const dy = posAttr.array[i * 3 + 1] - posAttr.array[j * 3 + 1];
        const dz = posAttr.array[i * 3 + 2] - posAttr.array[j * 3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < LINK_DIST) {
          const li = linkIdx * 6;
          linePositions[li]     = posAttr.array[i * 3];
          linePositions[li + 1] = posAttr.array[i * 3 + 1];
          linePositions[li + 2] = posAttr.array[i * 3 + 2];
          linePositions[li + 3] = posAttr.array[j * 3];
          linePositions[li + 4] = posAttr.array[j * 3 + 1];
          linePositions[li + 5] = posAttr.array[j * 3 + 2];
          linkIdx++;
        }
      }
    }
    /* zero-out unused segment slots so stale lines vanish */
    for (let k = linkIdx * 6; k < MAX_LINKS * 6; k++) linePositions[k] = 0;
    lineGeo.attributes.position.needsUpdate = true;
    lineGeo.setDrawRange(0, linkIdx * 2);

    /* smooth camera parallax rotation */
    scene.rotation.y += (targetRot.y - scene.rotation.y) * 0.03;
    scene.rotation.x += (targetRot.x - scene.rotation.x) * 0.03;
    scene.rotation.z += dt * 0.01;

    renderer.render(scene, camera);
  }
  animate();
})();
