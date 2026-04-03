/* ============================================
   SPACE EXPLORATION HUB - JAVASCRIPT
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initStarfield();
  initNavigation();
  initScrollAnimations();
  initStatCounters();
  initMarsCanvas();
  initOrbitCanvas();
  initFactoryCanvas();
  initVideoPlaceholder();
});

/* === STARFIELD CANVAS === */
function initStarfield() {
  const canvas = document.getElementById('starfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let stars = [];
  let shootingStars = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createStars() {
    stars = [];
    const count = Math.floor((canvas.width * canvas.height) / 4000);
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.5 + 0.3,
        opacity: Math.random() * 0.8 + 0.2,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        twinkleOffset: Math.random() * Math.PI * 2,
      });
    }
  }

  function createShootingStar() {
    if (Math.random() < 0.004 && shootingStars.length < 2) {
      shootingStars.push({
        x: Math.random() * canvas.width,
        y: 0,
        length: Math.random() * 80 + 40,
        speed: Math.random() * 8 + 4,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.3,
        opacity: 1,
      });
    }
  }

  function draw(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    stars.forEach((star) => {
      const twinkle = Math.sin(time * star.twinkleSpeed + star.twinkleOffset);
      const opacity = star.opacity * (0.5 + twinkle * 0.5);
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
      ctx.fill();

      if (star.radius > 1.2) {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius * 2, 0, Math.PI * 2);
        const hue = star.twinkleOffset > Math.PI ? 190 : 280;
        ctx.fillStyle = `hsla(${hue}, 100%, 70%, ${opacity * 0.15})`;
        ctx.fill();
      }
    });

    createShootingStar();
    shootingStars = shootingStars.filter((ss) => {
      ss.x += Math.cos(ss.angle) * ss.speed;
      ss.y += Math.sin(ss.angle) * ss.speed;
      ss.opacity -= 0.01;
      if (ss.opacity <= 0) return false;

      const tailX = ss.x - Math.cos(ss.angle) * ss.length;
      const tailY = ss.y - Math.sin(ss.angle) * ss.length;
      const gradient = ctx.createLinearGradient(tailX, tailY, ss.x, ss.y);
      gradient.addColorStop(0, 'rgba(255,255,255,0)');
      gradient.addColorStop(1, `rgba(255,255,255,${ss.opacity})`);
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(ss.x, ss.y);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      return ss.x < canvas.width + 100 && ss.y < canvas.height + 100;
    });

    requestAnimationFrame(draw);
  }

  resize();
  createStars();
  draw(0);
  window.addEventListener('resize', () => { resize(); createStars(); });
}

/* === NAVIGATION === */
function initNavigation() {
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const links = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);

    const sections = document.querySelectorAll('.section, footer');
    let current = '';
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 150;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id') || '';
      }
    });
    links.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  });

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  links.forEach((link) => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });
}

/* === SCROLL ANIMATIONS (Intersection Observer) === */
function initScrollAnimations() {
  const fadeElements = document.querySelectorAll('.fade-in');

  // Make hero content visible immediately
  const heroContent = document.querySelector('.hero-content.fade-in');
  if (heroContent) {
    setTimeout(() => heroContent.classList.add('visible'), 300);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px -30px 0px' }
  );

  fadeElements.forEach((el) => {
    if (el !== heroContent) {
      observer.observe(el);
    }
  });
}

/* === STAT COUNTERS === */
function initStatCounters() {
  const counters = document.querySelectorAll('.stat-number');
  let counted = false;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !counted) {
          counted = true;
          counters.forEach((counter) => {
            const target = parseInt(counter.getAttribute('data-target'));
            const duration = 2000;
            const startTime = performance.now();

            function updateCounter(currentTime) {
              const elapsed = currentTime - startTime;
              const progress = Math.min(elapsed / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              counter.textContent = Math.floor(eased * target).toLocaleString();
              if (progress < 1) {
                requestAnimationFrame(updateCounter);
              } else {
                counter.textContent = target.toLocaleString();
              }
            }
            requestAnimationFrame(updateCounter);
          });
        }
      });
    },
    { threshold: 0.5 }
  );

  const statsRow = document.querySelector('.stats-row');
  if (statsRow) observer.observe(statsRow);
}

/* === MARS ROTATING GLOBE CANVAS === */
function initMarsCanvas() {
  const canvas = document.getElementById('marsCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const radius = 100;
  let rotation = 0;
  let dragOffset = 0;
  let isDragging = false;
  let lastX = 0;

  const surfaceData = [];
  for (let i = 0; i < 200; i++) {
    surfaceData.push({
      lon: Math.random() * Math.PI * 2,
      lat: (Math.random() - 0.5) * Math.PI,
      size: Math.random() * 8 + 2,
      shade: Math.random() * 0.3,
    });
  }

  canvas.addEventListener('mousedown', (e) => { isDragging = true; lastX = e.offsetX; });
  canvas.addEventListener('mousemove', (e) => { if (isDragging) { dragOffset += (e.offsetX - lastX) * 0.01; lastX = e.offsetX; } });
  canvas.addEventListener('mouseup', () => (isDragging = false));
  canvas.addEventListener('mouseleave', () => (isDragging = false));
  canvas.addEventListener('touchstart', (e) => { isDragging = true; lastX = e.touches[0].clientX; e.preventDefault(); }, { passive: false });
  canvas.addEventListener('touchmove', (e) => { if (isDragging) { dragOffset += (e.touches[0].clientX - lastX) * 0.01; lastX = e.touches[0].clientX; } e.preventDefault(); }, { passive: false });
  canvas.addEventListener('touchend', () => (isDragging = false));

  function draw() {
    ctx.clearRect(0, 0, w, h);
    rotation += 0.003;
    const totalRot = rotation + dragOffset;

    // Atmosphere glow
    const atmosGrad = ctx.createRadialGradient(cx, cy, radius - 5, cx, cy, radius + 25);
    atmosGrad.addColorStop(0, 'rgba(255, 100, 50, 0.15)');
    atmosGrad.addColorStop(0.5, 'rgba(255, 80, 30, 0.05)');
    atmosGrad.addColorStop(1, 'rgba(255, 80, 30, 0)');
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 25, 0, Math.PI * 2);
    ctx.fillStyle = atmosGrad;
    ctx.fill();

    // Mars base
    const marsGrad = ctx.createRadialGradient(cx - 30, cy - 30, 10, cx, cy, radius);
    marsGrad.addColorStop(0, '#d4734e');
    marsGrad.addColorStop(0.5, '#b85533');
    marsGrad.addColorStop(1, '#8b3a22');
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = marsGrad;
    ctx.fill();

    // Surface features
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    surfaceData.forEach((feature) => {
      const lon = feature.lon + totalRot;
      const x3d = Math.cos(feature.lat) * Math.sin(lon);
      const z3d = Math.cos(feature.lat) * Math.cos(lon);
      if (z3d > -0.2) {
        const screenX = cx + x3d * radius;
        const screenY = cy + Math.sin(feature.lat) * radius;
        const alpha = Math.max(0, z3d) * 0.4;
        ctx.beginPath();
        ctx.arc(screenX, screenY, feature.size * (0.5 + z3d * 0.5), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(139, 58, 34, ${alpha + feature.shade * 0.3})`;
        ctx.fill();
      }
    });

    // Polar ice caps
    ctx.beginPath();
    ctx.ellipse(cx, cy - radius + 12, 35, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(220, 210, 200, 0.3)';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, cy + radius - 10, 25, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(220, 210, 200, 0.2)';
    ctx.fill();
    ctx.restore();

    // Specular highlight
    const specGrad = ctx.createRadialGradient(cx - 35, cy - 35, 5, cx, cy, radius);
    specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
    specGrad.addColorStop(0.3, 'rgba(255, 255, 255, 0.03)');
    specGrad.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = specGrad;
    ctx.fill();

    requestAnimationFrame(draw);
  }
  draw();
}

/* === ORBITING SATELLITES CANVAS === */
function initOrbitCanvas() {
  const canvas = document.getElementById('orbitCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;

  const satellites = [
    { orbitRadius: 90, speed: 0.015, angle: 0, size: 4, color: '#00d4ff', tilt: 0.3 },
    { orbitRadius: 120, speed: 0.008, angle: Math.PI, size: 3, color: '#ff00ff', tilt: -0.2 },
    { orbitRadius: 65, speed: 0.025, angle: Math.PI / 2, size: 3.5, color: '#ffd700', tilt: 0.5 },
  ];

  canvas.addEventListener('click', () => {
    if (satellites.length < 10) {
      satellites.push({
        orbitRadius: 50 + Math.random() * 90,
        speed: 0.005 + Math.random() * 0.025,
        angle: Math.random() * Math.PI * 2,
        size: 2 + Math.random() * 3,
        color: ['#00d4ff', '#ff00ff', '#ffd700', '#00ff88'][Math.floor(Math.random() * 4)],
        tilt: (Math.random() - 0.5) * 0.8,
      });
    }
  });

  function draw() {
    ctx.clearRect(0, 0, w, h);

    // Central planet
    const planetGrad = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, 22);
    planetGrad.addColorStop(0, '#d4734e');
    planetGrad.addColorStop(1, '#8b3a22');
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fillStyle = planetGrad;
    ctx.fill();

    // Glow
    const glowGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 35);
    glowGrad.addColorStop(0, 'rgba(212, 115, 78, 0.2)');
    glowGrad.addColorStop(1, 'rgba(212, 115, 78, 0)');
    ctx.beginPath();
    ctx.arc(cx, cy, 35, 0, Math.PI * 2);
    ctx.fillStyle = glowGrad;
    ctx.fill();

    satellites.forEach((sat) => {
      sat.angle += sat.speed;
      const yScale = 0.4 + Math.abs(sat.tilt) * 0.6;

      // Orbit path
      ctx.beginPath();
      ctx.ellipse(cx, cy, sat.orbitRadius, sat.orbitRadius * yScale, sat.tilt, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 0.5;
      ctx.stroke();

      const sx = cx + Math.cos(sat.angle) * sat.orbitRadius;
      const sy = cy + Math.sin(sat.angle) * sat.orbitRadius * yScale;

      // Trail
      const r = parseInt(sat.color.slice(1, 3), 16);
      const g = parseInt(sat.color.slice(3, 5), 16);
      const b = parseInt(sat.color.slice(5, 7), 16);

      for (let t = 1; t <= 8; t++) {
        const trailAngle = sat.angle - sat.speed * t * 3;
        const tx = cx + Math.cos(trailAngle) * sat.orbitRadius;
        const ty = cy + Math.sin(trailAngle) * sat.orbitRadius * yScale;
        ctx.beginPath();
        ctx.arc(tx, ty, sat.size * (1 - t / 10), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.3 - t * 0.035})`;
        ctx.fill();
      }

      // Satellite glow
      const satGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, sat.size * 4);
      satGlow.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.3)`);
      satGlow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      ctx.beginPath();
      ctx.arc(sx, sy, sat.size * 4, 0, Math.PI * 2);
      ctx.fillStyle = satGlow;
      ctx.fill();

      // Satellite body
      ctx.beginPath();
      ctx.arc(sx, sy, sat.size, 0, Math.PI * 2);
      ctx.fillStyle = sat.color;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }
  draw();
}

/* === FACTORY ASSEMBLY CANVAS === */
function initFactoryCanvas() {
  const canvas = document.getElementById('factoryCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  let time = 0;

  function drawGround() {
    const grad = ctx.createLinearGradient(0, h * 0.7, 0, h);
    grad.addColorStop(0, '#3d1a0a');
    grad.addColorStop(1, '#2a1008');
    ctx.fillStyle = grad;
    ctx.fillRect(0, h * 0.7, w, h * 0.3);
    ctx.beginPath();
    ctx.moveTo(0, h * 0.7);
    ctx.lineTo(w, h * 0.7);
    ctx.strokeStyle = 'rgba(255, 100, 50, 0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function drawFactory(x, y) {
    ctx.fillStyle = '#1a2a4a';
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.4)';
    ctx.lineWidth = 1;
    ctx.fillRect(x - 35, y - 30, 70, 30);
    ctx.strokeRect(x - 35, y - 30, 70, 30);
    ctx.fillRect(x - 25, y - 55, 50, 25);
    ctx.strokeRect(x - 25, y - 55, 50, 25);

    ctx.beginPath();
    ctx.moveTo(x, y - 55);
    ctx.lineTo(x, y - 75);
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (Math.sin(time * 3) > 0) {
      ctx.beginPath();
      ctx.arc(x, y - 75, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ff0044';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y - 75, 8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 68, 0.2)';
      ctx.fill();
    }

    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = `rgba(0, 212, 255, ${0.3 + Math.sin(time * 2 + i) * 0.2})`;
      ctx.fillRect(x - 20 + i * 15, y - 50, 8, 8);
    }
  }

  function drawRoboticArm(baseX, baseY) {
    const armAngle = Math.sin(time * 0.8) * 0.5;
    const forearmAngle = Math.sin(time * 0.8 + 1) * 0.4;

    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.fillStyle = '#2a3a5a';
    ctx.fillRect(-8, -5, 16, 5);

    ctx.save();
    ctx.rotate(armAngle - 0.8);
    ctx.fillStyle = '#3a4a6a';
    ctx.fillRect(-3, -40, 6, 40);

    ctx.beginPath();
    ctx.arc(0, -40, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#00d4ff';
    ctx.fill();

    ctx.translate(0, -40);
    ctx.rotate(forearmAngle);
    ctx.fillStyle = '#4a5a7a';
    ctx.fillRect(-2.5, -35, 5, 35);

    ctx.translate(0, -35);
    const gripOpen = 3 + Math.sin(time * 2) * 2;
    ctx.beginPath();
    ctx.moveTo(-gripOpen, 0);
    ctx.lineTo(-gripOpen - 3, -8);
    ctx.moveTo(gripOpen, 0);
    ctx.lineTo(gripOpen + 3, -8);
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  function drawHabitat(x, y, progress) {
    const p = Math.min(progress, 1);

    if (p > 0) {
      ctx.fillStyle = 'rgba(60, 60, 80, 0.8)';
      ctx.fillRect(x - 30, y - 5 * Math.min(p * 5, 1), 60, 5 * Math.min(p * 5, 1));
    }
    if (p > 0.2) {
      const wallH = 25 * Math.min((p - 0.2) * 3, 1);
      ctx.fillStyle = 'rgba(80, 90, 110, 0.7)';
      ctx.fillRect(x - 28, y - 5 - wallH, 56, wallH);
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.3)';
      ctx.lineWidth = 0.5;
      ctx.strokeRect(x - 28, y - 5 - wallH, 56, wallH);
    }
    if (p > 0.5) {
      const domeP = Math.min((p - 0.5) * 3, 1);
      ctx.beginPath();
      ctx.ellipse(x, y - 30, 28 * domeP, 18 * domeP, 0, Math.PI, 0);
      ctx.fillStyle = 'rgba(100, 120, 160, 0.5)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.4)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    if (p > 0.8) {
      const glowAlpha = (p - 0.8) * 5;
      ctx.beginPath();
      ctx.arc(x, y - 25, 6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 212, 255, ${0.3 * glowAlpha})`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y - 25, 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 212, 255, ${0.6 * glowAlpha})`;
      ctx.fill();
    }
  }

  function drawSolarPanel(x, y, deployProgress) {
    const dp = Math.min(deployProgress, 1);
    const panelW = 20 * dp;
    ctx.fillStyle = '#4a5a6a';
    ctx.fillRect(x - 1.5, y - 20, 3, 20);
    ctx.fillStyle = '#1a3a6a';
    ctx.fillRect(x - panelW, y - 22, panelW * 2, 8);
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.5)';
    ctx.lineWidth = 0.5;
    ctx.strokeRect(x - panelW, y - 22, panelW * 2, 8);

    if (dp > 0.5) {
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.2)';
      for (let i = 1; i < 4; i++) {
        const lx = x - panelW + (panelW * 2 * i) / 4;
        ctx.beginPath();
        ctx.moveTo(lx, y - 22);
        ctx.lineTo(lx, y - 14);
        ctx.stroke();
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    time += 0.016;

    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.7);
    skyGrad.addColorStop(0, '#0a0510');
    skyGrad.addColorStop(1, '#1a0a20');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h * 0.7);

    for (let i = 0; i < 30; i++) {
      const sx = (i * 97 + Math.sin(i * 3.7) * 50) % w;
      const sy = (i * 43 + Math.cos(i * 2.3) * 30) % (h * 0.65);
      const twinkle = Math.sin(time * 1.5 + i) * 0.3 + 0.7;
      ctx.beginPath();
      ctx.arc(sx, sy, 0.8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${twinkle * 0.6})`;
      ctx.fill();
    }

    drawGround();

    const cycleTime = time % 10;
    const buildProgress = cycleTime / 8;

    drawFactory(70, h * 0.7);
    drawRoboticArm(140, h * 0.7);
    drawHabitat(220, h * 0.7, buildProgress);

    const solarProgress = Math.max(0, buildProgress - 0.6) * 4;
    drawSolarPanel(170, h * 0.7, solarProgress);
    drawSolarPanel(270, h * 0.7, Math.max(0, solarProgress - 0.3));

    // Progress bar
    const barW = w - 40;
    const barH = 6;
    const barY = h - 20;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(20, barY, barW, barH);
    ctx.fillStyle = 'rgba(0, 212, 255, 0.6)';
    ctx.fillRect(20, barY, barW * Math.min(buildProgress, 1), barH);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Assembly: ${Math.min(Math.floor(buildProgress * 100), 100)}%`, w / 2, barY - 6);

    requestAnimationFrame(draw);
  }
  draw();
}

/* === VIDEO PLACEHOLDER === */
function initVideoPlaceholder() {
  const videoPlaceholder = document.querySelector('.video-placeholder');
  if (videoPlaceholder) {
    videoPlaceholder.addEventListener('click', () => {
      window.open('https://www.nasa.gov/mission/artemis-ii/', '_blank');
    });
  }
}