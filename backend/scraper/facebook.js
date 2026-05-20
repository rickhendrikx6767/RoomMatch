async function scrapeFacebookGroup() {
  let browser;
  try {
    const puppeteer = require('puppeteer');
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });

    const page = await browser.newPage();
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
    );
    await page.setViewport({ width: 1280, height: 800 });

    await page.goto('https://www.facebook.com/groups/kamergezochtaangebodentilburg/', {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });

    await new Promise(r => setTimeout(r, 3000));

    const posts = await page.evaluate(() => {
      const results = [];
      const postEls = document.querySelectorAll('[data-pagelet^="FeedUnit"]');

      postEls.forEach(el => {
        const text = el.innerText || '';
        if (!text.includes('Tilburg') && !text.includes('kamer') && !text.includes('€')) return;

        const priceMatch = text.match(/€\s*(\d{3,4})/);
        const sizeMatch = text.match(/(\d{1,3})\s*m²/i);

        const neighbourhoods = ['Centrum','Noord','West','Reeshof','Broekhoven','Quirijnstok','Berkel-Enschot'];
        let foundNeighbourhood = '';
        for (const n of neighbourhoods) {
          if (text.toLowerCase().includes(n.toLowerCase())) { foundNeighbourhood = n; break; }
        }

        const imgs = Array.from(el.querySelectorAll('img'))
          .map(i => i.src)
          .filter(s => s && !s.includes('emoji') && !s.includes('avatar') && s.startsWith('http'));

        results.push({
          description: text.slice(0, 500),
          price: priceMatch ? parseInt(priceMatch[1]) : null,
          size: sizeMatch ? sizeMatch[1] : null,
          neighbourhood: foundNeighbourhood || 'Tilburg',
          photos: imgs.slice(0, 3),
          source: 'facebook',
        });
      });

      return results.slice(0, 10);
    });

    return { ok: true, listings: posts };
  } catch (err) {
    console.error('Facebook scraper error:', err.message);
    return { ok: false, error: err.message, listings: [] };
  } finally {
    if (browser) await browser.close();
  }
}

module.exports = { scrapeFacebookGroup };
