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
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
await page.goto('http://localhost:3000', { waitUntil: 'networkidle2', timeout: 30000 });

// Disable scroll reveal animations for clean screenshot
await page.addStyleTag({ content: 'section { opacity: 1 !important; transform: none !important; transition: none !important; }' });
await new Promise(r => setTimeout(r, 800));

await page.screenshot({ path: join(outDir, 'screenshot-full.png'), fullPage: true });
console.log('Saved: temporary screenshots/screenshot-full.png');
await browser.close();
