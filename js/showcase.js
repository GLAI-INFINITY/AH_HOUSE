/* ANIME HOUSE - Character Showcase */

/**
 * Character data - placeholder names/roles, will use extracted images
 */
const characterData = [
  { name: 'KAITO', role: 'FOUNDER', accent: '#FFD700', glow: 'rgba(255, 215, 0, 0.4)' },
  { name: 'YUKI', role: 'ARTIST', accent: '#00E5D8', glow: 'rgba(0, 229, 216, 0.4)' },
  { name: 'REN', role: 'DEVELOPER', accent: '#DC143C', glow: 'rgba(220, 20, 60, 0.4)' },
  { name: 'SORA', role: 'DESIGNER', accent: '#FF6B35', glow: 'rgba(255, 107, 53, 0.4)' },
  { name: 'MIKA', role: 'STRATEGIST', accent: '#A855F7', glow: 'rgba(168, 85, 247, 0.4)' },
  { name: 'HIRO', role: 'ENGINEER', accent: '#22D3EE', glow: 'rgba(34, 211, 238, 0.4)' },
  { name: 'AOI', role: 'CREATOR', accent: '#F472B6', glow: 'rgba(244, 114, 182, 0.4)' },
  { name: 'KENJI', role: 'VISIONARY', accent: '#4ADE80', glow: 'rgba(74, 222, 128, 0.4)' }
];

/**
 * Showcase - Handles character grid rendering and scroll animations
 */
class Showcase {
  constructor() {
    this.grid = document.getElementById('showcase-grid');
    this.cards = [];
    this.observer = null;

    this.init();
  }

  init() {
    if (!this.grid) {
      console.warn('Showcase: Grid element not found');
      return;
    }

    this.renderCards();
    this.setupScrollAnimations();
    this.setupHoverEffects();
  }

  renderCards() {
    // Check for extracted character images
    const charactersDir = 'assets/characters/';

    characterData.forEach((data, index) => {
      const card = this.createCard(data, index);
      this.grid.appendChild(card);
      this.cards.push(card);
    });
  }

  createCard(data, index) {
    const card = document.createElement('article');
    card.className = 'character-card';
    card.setAttribute('data-index', index);
    card.setAttribute('role', 'listitem');
    card.tabIndex = 0;

    // Set CSS custom properties for accent colors
    card.style.setProperty('--card-accent', data.accent);
    card.style.setProperty('--card-glow', data.glow);

    // Image path - try extracted first, fallback to placeholder
    const imageNumber = (index % 8) + 1;
    const imagePath = `assets/characters/char-${imageNumber.toString().padStart(2, '0')}.webp`;

    card.innerHTML = `
      <div class="character-card__image">
        <img
          src="${imagePath}"
          alt="${data.name} - ${data.role}"
          loading="lazy"
          onerror="this.onerror=null; this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 300 400%22%3E%3Crect fill=%22%231a1a1a%22 width=%22100%25%22 height=%22100%25%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 fill=%22%23333%22 font-family=%22system-ui%22 font-size=%2214%22%3E${data.name}%3C/text%3E%3C/svg%3E'"
        >
      </div>
      <div class="character-card__content">
        <h3 class="character-card__name">${data.name}</h3>
        <p class="character-card__role">${data.role}</p>
      </div>
      <span class="character-card__tag">${data.role}</span>
    `;

    return card;
  }

  setupScrollAnimations() {
    if (typeof ScrollTrigger === 'undefined') {
      console.warn('Showcase: ScrollTrigger not available, using IntersectionObserver fallback');
      this.setupIntersectionObserverFallback();
      return;
    }

    // Batch animate cards with ScrollTrigger
    ScrollTrigger.batch('.character-card', {
      start: 'top 85%',
      end: 'bottom 20%',
      onEnter: (elements) => {
        elements.forEach((el, i) => {
          gsap.to(el, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            delay: i * 0.08,
            ease: 'power3.out',
            overwrite: true
          });
        });
      },
      onLeaveBack: (elements) => {
        elements.forEach(el => {
          gsap.to(el, {
            opacity: 0,
            y: 40,
            scale: 0.95,
            duration: 0.5,
            ease: 'power2.in',
            overwrite: true
          });
        });
      }
    });
  }

  setupIntersectionObserverFallback() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('is-visible');
          }, i * 80);
        } else {
          entry.target.classList.remove('is-visible');
        }
      });
    }, {
      rootMargin: '0px 0px -10% 0px',
      threshold: 0.1
    });

    this.cards.forEach(card => observer.observe(card));
    this.observer = observer;
  }

  setupHoverEffects() {
    // Enhanced hover with keyboard support
    this.cards.forEach(card => {
      // Mouse enter
      card.addEventListener('mouseenter', () => this.onCardHover(card, true));
      card.addEventListener('mouseleave', () => this.onCardHover(card, false));

      // Keyboard focus
      card.addEventListener('focus', () => this.onCardHover(card, true));
      card.addEventListener('blur', () => this.onCardHover(card, false));
    });
  }

  onCardHover(card, isHovering) {
    if (isHovering) {
      card.style.transform = 'translateY(-8px)';
    } else {
      card.style.transform = '';
    }
  }

  // Public method to refresh (e.g., after dynamic content)
  refresh() {
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
  }

  destroy() {
    if (this.observer) {
      this.observer.disconnect();
    }
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.getAll().forEach(t => {
        if (t.vars && t.vars.batch === '.character-card') {
          t.kill();
        }
      });
    }
  }
}

// Initialize when DOM ready
function initShowcase() {
  // Wait for GSAP/ScrollTrigger
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    window.showcase = new Showcase();
  } else {
    const checkGSAP = setInterval(() => {
      if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        clearInterval(checkGSAP);
        window.showcase = new Showcase();
      }
    }, 50);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initShowcase);
} else {
  initShowcase();
}

// Export
window.Showcase = Showcase;