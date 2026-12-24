const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: '/home/chris/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome' });
  const page = await browser.newPage();

  const errors = [];
  const failedRequests = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });
  page.on('pageerror', error => {
    errors.push(error.message);
  });
  page.on('requestfailed', request => {
    failedRequests.push(`${request.url()} - ${request.failure()?.errorText}`);
  });

  try {
    await page.goto('http://localhost:8080/', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(3000); // Wait for animations to start

    // Check hero elements exist
    const hero = await page.$('#hero');
    const layers = await page.$$('.hero__layer');
    const character = await page.$('.character-main');
    const typography = await page.$('.typography');
    const particles = await page.$('#particles-bg');
    const showcase = await page.$('#showcase');

    console.log('=== Page Structure ===');
    console.log('Hero:', !!hero);
    console.log('Layers:', layers.length);
    console.log('Character:', !!character);
    console.log('Typography:', !!typography);
    console.log('Particles canvas:', !!particles);
    console.log('Showcase:', !!showcase);

    // Check computed styles
    if (character) {
      const charStyle = await character.evaluate(el => getComputedStyle(el));
      console.log('\nCharacter styles:');
      console.log('  position:', charStyle.position);
      console.log('  z-index:', charStyle.zIndex);
      console.log('  max-height:', charStyle.maxHeight);
    }

    if (typography) {
      const typoStyle = await typography.evaluate(el => getComputedStyle(el));
      console.log('\nTypography styles:');
      console.log('  font-size:', typoStyle.fontSize);
      console.log('  background-clip:', typoStyle.backgroundClip);
      console.log('  -webkit-mask-image:', typoStyle.webkitMaskImage ? 'set' : 'none');
    }

    // Test scroll
    console.log('\n=== Testing Scroll ===');
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(500);

    const charTransform = await page.evaluate(() => {
      const el = document.querySelector('.hero__layer--character');
      return el ? getComputedStyle(el).transform : 'none';
    });
    console.log('Character layer transform after scroll:', charTransform);

    // Check showcase cards
    const cards = await page.$$('.character-card');
    console.log('\nShowcase cards:', cards.length);

  } catch (e) {
    console.error('Test error:', e.message);
  }

  console.log('\n=== Console Errors ===');
  if (errors.length === 0) {
    console.log('No errors!');
  } else {
    errors.forEach(e => console.log('ERROR:', e));
  }

  console.log('\n=== Failed Requests ===');
  if (failedRequests.length === 0) {
    console.log('No failed requests!');
  } else {
    failedRequests.forEach(r => console.log('FAILED:', r));
  }

  await browser.close();
  process.exit(errors.length > 0 ? 1 : 0);
})();