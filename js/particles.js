/* ANIME HOUSE - Particle System */

/**
 * Atmospheric particle system for hero background
 * Canvas-based for performance
 */
class ParticleSystem {
  constructor(canvasId, options = {}) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) {
      console.warn(`ParticleSystem: Canvas #${canvasId} not found`);
      return;
    }

    this.ctx = this.canvas.getContext('2d', { alpha: true });
    this.particles = [];
    this.options = {
      count: options.count || 80,
      colors: options.colors || [
        '#FFD700',  // Yellow
        '#00E5D8',  // Turquoise
        '#DC143C',  // Crimson
        '#FFFFFF',  // White
        '#FFA500',  // Orange
        '#FF6B6B'   // Light red
      ],
      minSize: 0.5,
      maxSize: 2.5,
      speed: 0.15,
      opacityMin: 0.08,
      opacityMax: 0.35,
      flickerSpeed: 0.008,
      connectDistance: 0, // Disable connections for performance
    };

    this.width = 0;
    this.height = 0;
    this.dpr = window.devicePixelRatio || 1;
    this.animationId = null;
    this.lastTime = 0;
    this.isVisible = true;

    this.init();
  }

  init() {
    this.resize();
    this.createParticles();
    this.setupEventListeners();
    this.animate();
  }

  setupEventListeners() {
    // Resize handler with debounce
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => this.resize(), 150);
    });

    // Pause when tab not visible
    this._visibilityHandler = () => {
      this.isVisible = !document.hidden;
      if (this.isVisible) {
        this.lastTime = performance.now();
        this.animate();
      }
    };
    document.addEventListener('visibilitychange', this._visibilityHandler);

    // Reduced motion support
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleReducedMotion = (e) => {
      if (e.matches) {
        this.pause();
      } else {
        this.resume();
      }
    };
    mediaQuery.addEventListener('change', handleReducedMotion);
    this._reducedMotionHandler = handleReducedMotion;
    this._mediaQuery = mediaQuery;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = rect.width || window.innerWidth;
    this.height = rect.height || window.innerHeight;

    // Set actual canvas size accounting for DPR
    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;

    // Scale context
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Reposition particles
    this.particles.forEach(p => {
      if (p.x > this.width) p.x = this.width * Math.random();
      if (p.y > this.height) p.y = this.height * Math.random();
    });
  }

  createParticles() {
    this.particles = [];
    for (let i = 0; i < this.options.count; i++) {
      this.particles.push(this.createParticle());
    }
  }

  createParticle() {
    const angle = Math.random() * Math.PI * 2;
    const speed = this.options.speed * (0.3 + Math.random() * 0.7);

    return {
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      size: this.options.minSize + Math.random() * (this.options.maxSize - this.options.minSize),
      color: this.options.colors[Math.floor(Math.random() * this.options.colors.length)],
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed * 0.5, // Slower vertical movement
      opacity: this.options.opacityMin + Math.random() * (this.options.opacityMax - this.options.opacityMin),
      targetOpacity: this.options.opacityMin + Math.random() * (this.options.opacityMax - this.options.opacityMin),
      flicker: Math.random() * Math.PI * 2,
      flickerSpeed: this.options.flickerSpeed * (0.5 + Math.random()),
      driftPhase: Math.random() * Math.PI * 2,
      driftSpeed: 0.0005 + Math.random() * 0.001,
      driftAmount: 0.3 + Math.random() * 0.7
    };
  }

  animate(currentTime = performance.now()) {
    if (!this.isVisible) return;

    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // Cap delta time to prevent huge jumps
    const dt = Math.min(deltaTime, 50);

    this.ctx.clearRect(0, 0, this.width, this.height);

    this.particles.forEach(p => this.updateParticle(p, dt));
    this.particles.forEach(p => this.drawParticle(p));

    this.animationId = requestAnimationFrame((t) => this.animate(t));
  }

  updateParticle(p, dt) {
    // Flicker effect
    p.flicker += p.flickerSpeed * dt;
    const flickerAmount = 0.3 + 0.7 * Math.sin(p.flicker);
    p.opacity += (p.targetOpacity * flickerAmount - p.opacity) * 0.02;

    // Subtle drift
    p.driftPhase += p.driftSpeed * dt;
    const driftX = Math.sin(p.driftPhase) * p.driftAmount;
    const driftY = Math.cos(p.driftPhase * 0.7) * p.driftAmount * 0.5;

    p.x += p.vx * dt + driftX;
    p.y += p.vy * dt + driftY;

    // Wrap around screen edges with buffer
    const buffer = 50;
    if (p.x < -buffer) p.x = this.width + buffer;
    if (p.x > this.width + buffer) p.x = -buffer;
    if (p.y < -buffer) p.y = this.height + buffer;
    if (p.y > this.height + buffer) p.y = -buffer;

    // Occasionally change target opacity
    if (Math.random() < 0.0001 * dt) {
      p.targetOpacity = this.options.opacityMin + Math.random() * (this.options.opacityMax - this.options.opacityMin);
    }
  }

  drawParticle(p) {
    if (p.opacity < 0.02) return;

    this.ctx.beginPath();
    this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

    // Parse color and apply opacity
    const color = this.hexToRgb(p.color);
    if (color) {
      this.ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${p.opacity})`;
      this.ctx.fill();
    }
  }

  hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }

  pause() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  resume() {
    if (!this.animationId && this.isVisible) {
      this.lastTime = performance.now();
      this.animate();
    }
  }

  destroy() {
    this.pause();
    window.removeEventListener('resize', this.resize);
    document.removeEventListener('visibilitychange', this._visibilityHandler);
    if (this._mediaQuery) {
      this._mediaQuery.removeEventListener('change', this._reducedMotionHandler);
    }
  }
}

// Initialize when DOM ready
let particleSystem = null;

function initParticles() {
  const canvas = document.getElementById('particles-bg');
  if (canvas && !particleSystem) {
    particleSystem = new ParticleSystem('particles-bg', {
      count: window.innerWidth < 768 ? 40 : 80,
      colors: [
        '#FFD700',  // Yellow
        '#00E5D8',  // Turquoise
        '#DC143C',  // Crimson
        '#FFFFFF',  // White
      ]
    });
  }
}

// Auto-init
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initParticles);
} else {
  initParticles();
}

// Export for manual control
window.ParticleSystem = ParticleSystem;
window.particleSystem = particleSystem;