/* ANIME HOUSE - Main Initialization */

/**
 * Global app initialization and coordination
 */
class App {
  constructor() {
    this.initialized = false;
    this.modules = {};
  }

  init() {
    if (this.initialized) return;

    // Wait for all dependencies
    this.waitForDependencies().then(() => {
      this.setupGlobalEventListeners();
      this.initializeModules();
      this.initialized = true;
      console.log('ANIME HOUSE initialized');
    });
  }

  waitForDependencies() {
    return new Promise((resolve) => {
      const check = () => {
        const hasGSAP = typeof gsap !== 'undefined';
        const hasScrollTrigger = typeof ScrollTrigger !== 'undefined';

        if (hasGSAP && hasScrollTrigger) {
          resolve();
        } else {
          setTimeout(check, 50);
        }
      };
      check();
    });
  }

  setupGlobalEventListeners() {
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#') return;

        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // Keyboard navigation enhancement
    document.addEventListener('keydown', (e) => {
      // ESC to close any potential modals/overlays
      if (e.key === 'Escape') {
        document.activeElement?.blur();
      }
    });

    // Performance: throttle scroll events
    let scrollTicking = false;
    window.addEventListener('scroll', () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(() => {
          scrollTicking = false;
        });
      }
    }, { passive: true });
  }

  initializeModules() {
    // Modules are auto-initialized via their own DOMContentLoaded handlers
    // This is just for coordination if needed

    this.modules.heroParallax = window.heroParallax;
    this.modules.showcase = window.showcase;
    this.modules.particleSystem = window.particleSystem;

    // Expose refresh method for debugging
    window.refreshAll = () => {
      if (this.modules.heroParallax) this.modules.heroParallax.refresh();
      if (this.modules.showcase) this.modules.showcase.refresh();
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    };
  }

  // Cleanup on page unload
  destroy() {
    Object.values(this.modules).forEach(module => {
      if (module && typeof module.destroy === 'function') {
        module.destroy();
      }
    });
  }
}

// Initialize app
const app = new App();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => app.init());
} else {
  app.init();
}

// Cleanup on page hide
window.addEventListener('pagehide', () => app.destroy());

// Export
window.App = app;