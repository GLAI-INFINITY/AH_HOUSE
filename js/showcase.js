/* ANIME HOUSE - Character Showcase */

/**
 * Character data - placeholder names/roles, will use extracted images
 */
const characterData = [
  { name: 'CHARACTER 01', role: 'PINK HOODED JACKET', accent: '#F472B6', glow: 'rgba(244, 114, 182, 0.4)' },
  { name: 'CHARACTER 02', role: 'SEATED IN MAGENTA', accent: '#00E5D8', glow: 'rgba(0, 229, 216, 0.4)' },
  { name: 'CHARACTER 03', role: 'RED JACKET', accent: '#DC143C', glow: 'rgba(220, 20, 60, 0.4)' },
  { name: 'CHARACTER 04', role: 'BLACK & GOLD', accent: '#FFD700', glow: 'rgba(255, 215, 0, 0.4)' },
  { name: 'CHARACTER 05', role: 'BLUE & VIOLET', accent: '#A855F7', glow: 'rgba(168, 85, 247, 0.4)' }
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

    // Use source crops from the original illustration, not placeholder cards.
    const imagePath = `assets/characters/featured-${(index + 1).toString().padStart(2, '0')}.webp`;

    const imageWrap = document.createElement('div');
    imageWrap.className = 'character-card__image';
    const image = document.createElement('img');
    image.src = imagePath;
    image.alt = `${data.name}: ${data.role}, from the original ANIME HOUSE illustration`;
    image.loading = 'lazy';
    imageWrap.appendChild(image);

    const content = document.createElement('div');
    content.className = 'character-card__content';
    const name = document.createElement('h3');
    name.className = 'character-card__name';
    name.textContent = data.name;
    const role = document.createElement('p');
    role.className = 'character-card__role';
    role.textContent = data.role;
    content.append(name, role);

    const tag = document.createElement('span');
    tag.className = 'character-card__tag';
    tag.textContent = data.role;
    card.append(imageWrap, content, tag);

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