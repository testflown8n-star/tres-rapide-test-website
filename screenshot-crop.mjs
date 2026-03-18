import puppeteer from 'puppeteer';
import { existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, 'temporary screenshots');
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: 'C:/Users/Manuel/.cache/puppeteer/chrome/win64-146.0.7680.76/chrome-win64/chrome.exe',
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1080, deviceScaleFactor: 1.5 });
await page.goto('http://localhost:3000', { waitUntil: 'networkidle2', timeout: 30000 });
await page.addStyleTag({ content: 'section, nav { opacity: 1 !important; transform: none !important; transition: none !important; }' });
await new Promise(r => setTimeout(r, 1000));

const sections = await page.evaluate(() => {
  return Array.from(document.querySelectorAll('section, footer')).map((el, i) => ({
    i,
    top: el.getBoundingClientRect().top + window.scrollY,
    height: el.scrollHeight,
  }));
});
console.log('Sections:', JSON.stringify(sections));

for (const sec of sections) {
  await page.evaluate((top) => window.scrollTo(0, top), sec.top);
  await new Promise(r => setTimeout(r, 400));
  const h = Math.min(sec.height, 1400);
  await page.screenshot({ path: join(outDir, `sec-${sec.i}.png`), clip: { x: 0, y: 0, width: 1440, height: h } });
  console.log(`Saved sec-${sec.i}.png (top=${sec.top}, h=${sec.height})`);
}

await browser.close();
