/* ANIME HOUSE - Hero Parallax Engine */

/**
 * HeroParallax - Three-layer scroll parallax with mouse response
 * Uses GSAP ScrollTrigger for smooth, performant animations
 */
class HeroParallax {
  constructor() {
    this.hero = document.getElementById('hero');
    this.layers = null;
    this.character = null;
    this.typography = null;
    this.characterWrap = null;
    this.environment = null;
    this.typographyWrap = null;

    this.isMobile = false;
    this.isReducedMotion = false;
    this.mouse = { x: 0, y: 0 };
    this.targetMouse = { x: 0, y: 0 };
    this.isVisible = true;
    this.mouseStrength = {
      character: 30,
      typography: 15,
      environment: 5
    };
    this.scrollProgress = 0;

    this.scrollTl = null;
    this.animationId = null;
    this.isInitialized = false;

    this.init();
  }

  init() {
    // Wait for GSAP to be available
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      console.warn('HeroParallax: GSAP or ScrollTrigger not loaded, retrying...');
      setTimeout(() => this.init(), 100);
      return;
    }

    this.cacheElements();
    this.detectCapabilities();
    this.registerPlugins();
    this.setupScrollTrigger();
    this.setupMouseParallax();
    this.setupResizeHandler();
    this.setupIntersectionObserver();
    this.animateEntrance();
    this.startAnimationLoop();
    this.isInitialized = true;

    console.log('HeroParallax initialized');
  }

  cacheElements() {
    this.layers = this.hero.querySelectorAll('.hero__layer');
    this.character = this.hero.querySelector('.character-main');
    this.typography = this.hero.querySelector('.typography');
    this.characterWrap = this.hero.querySelector('.character-wrap');
    this.environment = this.hero.querySelector('.environment');
    this.typographyWrap = this.hero.querySelector('.typography-wrap');
  }

  detectCapabilities() {
    this.isMobile = window.matchMedia('(max-width: 768px)').matches;
    this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Listen for changes
    window.matchMedia('(max-width: 768px)').addEventListener('change', (e) => {
      this.isMobile = e.matches;
      this.refresh();
    });

    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
      this.isReducedMotion = e.matches;
      this.refresh();
    });
  }

  registerPlugins() {
    gsap.registerPlugin(ScrollTrigger);
    // Default config
    gsap.defaults({
      ease: 'none'
    });
  }

  setupScrollTrigger() {
    if (this.isReducedMotion) return;

    // Kill existing triggers on refresh
    ScrollTrigger.getAll().forEach(t => t.kill());

    // Main scroll timeline
    this.scrollTl = gsap.timeline({
      scrollTrigger: {
        trigger: this.hero,
        start: 'top top',
        end: 'bottom top',
        scrub: 1, // 1 frame lag for smoothness
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          this.scrollProgress = self.progress;
          this.onScrollUpdate(self.progress, self.direction, self.velocity);
        },
        onRefresh: () => this.onRefresh()
      }
    });

    // Animate each layer independently based on data-depth
    this.layers.forEach(layer => {
      const depth = parseFloat(layer.dataset.depth) || 0;
      const isCharacter = layer.classList.contains('hero__layer--character');
      const direction = isCharacter ? -1 : 1;

      this.scrollTl.to(layer, {
        yPercent: direction * depth * 100,
        ease: 'none'
      }, 0);
    });

    // Character specific animations
    if (this.characterWrap) {
      this.scrollTl.to(this.characterWrap, {
        yPercent: -8,
        rotation: 0.8,
        ease: 'none'
      }, 0);
    }

    // Typography counter-movement
    if (this.typographyWrap) {
      this.scrollTl.to(this.typographyWrap, {
        yPercent: 12,
        scale: 1.03,
        ease: 'none'
      }, 0);
    }

    // Environment slow drift
    if (this.environment) {
      this.scrollTl.to(this.environment, {
        yPercent: 20,
        ease: 'none'
      }, 0);
    }

    // Clouds independent drift
    const clouds = this.hero.querySelector('.environment__clouds');
    if (clouds) {
      this.scrollTl.to(clouds, {
        xPercent: -15,
        ease: 'none'
      }, 0);
    }

    // Particle canvas subtle movement
    const particles = this.hero.querySelector('.environment__particles');
    if (particles) {
      this.scrollTl.to(particles, {
        yPercent: 10,
        ease: 'none'
      }, 0);
    }
  }

  animateEntrance() {
    if (this.isReducedMotion) return;

    // Initial state: layers start slightly offset, fade in
    gsap.set(this.layers, { autoAlpha: 0 });

    // Entrance sequence: environment -> typography -> character
    const entranceTl = gsap.timeline({ delay: 0.3 });

    entranceTl
      .to(this.environment, {
        autoAlpha: 1,
        yPercent: 0,
        duration: 1.2,
        ease: 'power3.out'
      }, 0)
      .to(this.typographyWrap, {
        autoAlpha: 1,
        yPercent: 0,
        scale: 1,
        duration: 1.0,
        ease: 'power3.out'
      }, 0.2)
      .to(this.characterWrap, {
        autoAlpha: 1,
        yPercent: 0,
        rotation: 0,
        duration: 1.0,
        ease: 'power3.out'
      }, 0.4)
      .to(this.hero.querySelector('.hero__scroll-indicator'), {
        autoAlpha: 1,
        duration: 0.8,
        ease: 'power3.out'
      }, 0.6);
  }

  setupMouseParallax() {
    if (this.isReducedMotion) return;

    // Throttled mousemove handler
    let ticking = false;
    const handleMouseMove = (e) => {
      this.targetMouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      this.targetMouse.y = (e.clientY / window.innerHeight - 0.5) * 2;

      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Touch drag parallax — works on mobile and desktop touch devices
    let isDragging = false;
    let touchTicking = false;
    const handleTouchStart = () => {
      isDragging = true;
    };
    const handleTouchMove = (e) => {
      if (!isDragging) return;
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        this.targetMouse.x = (touch.clientX / window.innerWidth - 0.5) * 2;
        this.targetMouse.y = (touch.clientY / window.innerHeight - 0.5) * 2;

        if (!touchTicking) {
          touchTicking = true;
          requestAnimationFrame(() => {
            touchTicking = false;
          });
        }
      }
    };
    const handleTouchEnd = () => {
      isDragging = false;
      // Return to center on release
      this.targetMouse.x = 0;
      this.targetMouse.y = 0;
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    this._mouseMoveHandler = handleMouseMove;
    this._touchStartHandler = handleTouchStart;
    this._touchMoveHandler = handleTouchMove;
    this._touchEndHandler = handleTouchEnd;
    this._touchCancelHandler = handleTouchEnd;
  }

  setupResizeHandler() {
    let resizeTimeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        const wasMobile = this.isMobile;
        this.isMobile = window.matchMedia('(max-width: 768px)').matches;

        if (wasMobile !== this.isMobile) {
          this.refresh();
        }

        // Refresh ScrollTrigger
        ScrollTrigger.refresh();
      }, 250);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    this._resizeHandler = handleResize;
  }

  setupIntersectionObserver() {
    // Pause animations when hero not visible
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.target === this.hero) {
          this.isVisible = entry.isIntersecting;
        }
      });
    }, { threshold: 0.1 });

    observer.observe(this.hero);
    this._observer = observer;
  }

  startAnimationLoop() {
    const animate = () => {
      // Smooth mouse follow (lerp)
      const lerpFactor = 0.08;
      this.mouse.x += (this.targetMouse.x - this.mouse.x) * lerpFactor;
      this.mouse.y += (this.targetMouse.y - this.mouse.y) * lerpFactor;

      // Apply mouse parallax (desktop only, not reduced motion)
      if (!this.isMobile && !this.isReducedMotion && this.isVisible) {
        this.applyMouseParallax();
      }

      this.animationId = requestAnimationFrame(animate);
    };

    animate();
  }

  applyMouseParallax() {
    // Character - strongest response
    if (this.characterWrap) {
      gsap.set(this.characterWrap, {
        x: this.mouse.x * this.mouseStrength.character,
        y: this.mouse.y * this.mouseStrength.character,
        rotation: this.mouse.x * 0.5
      });
    }

    // Typography - medium response
    if (this.typographyWrap) {
      gsap.set(this.typographyWrap, {
        x: this.mouse.x * this.mouseStrength.typography,
        y: this.mouse.y * this.mouseStrength.typography
      });
    }

    // Environment - subtle response
    if (this.environment) {
      gsap.set(this.environment, {
        x: this.mouse.x * this.mouseStrength.environment,
        y: this.mouse.y * this.mouseStrength.environment
      });
    }

    // Clouds - very subtle
    const clouds = this.hero.querySelector('.environment__clouds');
    if (clouds) {
      gsap.set(clouds, {
        x: this.mouse.x * 2,
        y: this.mouse.y * 1
      });
    }
  }

  onScrollUpdate(progress, direction, velocity) {
    this.scrollProgress = progress;

    // Optional: Dynamic adjustments based on scroll progress
    // Could adjust particle density, opacity, etc.

    // Character flag glint sync with scroll
    if (this.character) {
      const glint = this.hero.querySelector('.character__flag-glint');
      if (glint) {
        const glintProgress = (progress * 3) % 1;
        if (glintProgress < 0.15) {
          glint.style.opacity = glintProgress / 0.15 * 0.6;
        } else {
          glint.style.opacity = 0;
        }
      }
    }
  }

  onRefresh() {
    // Called when ScrollTrigger refreshes
    console.log('ScrollTrigger refreshed');
  }

  refresh() {
    if (!this.isInitialized) return;

    // Kill existing timeline
    if (this.scrollTl) {
      this.scrollTl.scrollTrigger.kill();
      this.scrollTl.kill();
    }

    // Re-setup
    this.cacheElements();
    this.setupScrollTrigger();
  }

  destroy() {
    // Cleanup
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }

    if (this.scrollTl) {
      this.scrollTl.scrollTrigger.kill();
      this.scrollTl.kill();
    }

    ScrollTrigger.getAll().forEach(t => t.kill());

    if (this._resizeHandler) {
      window.removeEventListener('resize', this._resizeHandler);
    }

    if (this._mouseMoveHandler) {
      window.removeEventListener('mousemove', this._mouseMoveHandler);
    }

    if (this._touchStartHandler) {
      window.removeEventListener('touchstart', this._touchStartHandler);
    }
    if (this._touchMoveHandler) {
      window.removeEventListener('touchmove', this._touchMoveHandler);
    }
    if (this._touchEndHandler) {
      window.removeEventListener('touchend', this._touchEndHandler);
    }
    if (this._touchCancelHandler) {
      window.removeEventListener('touchcancel', this._touchCancelHandler);
    }

    if (this._observer) {
      this._observer.disconnect();
    }
  }
}

// Initialize when DOM ready and GSAP loaded
function initHeroParallax() {
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    window.heroParallax = new HeroParallax();
  } else {
    // Wait for GSAP
    const checkGSAP = setInterval(() => {
      if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        clearInterval(checkGSAP);
        window.heroParallax = new HeroParallax();
      }
    }, 50);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHeroParallax);
} else {
  initHeroParallax();
}

// Export
window.HeroParallax = HeroParallax;