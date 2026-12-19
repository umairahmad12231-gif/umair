#!/usr/bin/env node
// Usage: node make_qr.js https://your-public-url/
// Writes umair-ahmad-qr.png (2048px) and verifies it decodes back to the URL.
const fs = require('fs');
const QRCode = require('qrcode');
const { PNG } = require('pngjs');
const jsQR = require('jsqr');

const url = process.argv[2];
if (!url) { console.error('Usage: node make_qr.js <public https URL>'); process.exit(1); }
let u;
try { u = new URL(url); } catch { console.error('Invalid URL'); process.exit(1); }
if (/^(localhost|127\.|0\.0\.0\.0|192\.168\.|10\.)/.test(u.hostname) || /(trycloudflare|ngrok|loca\.lt)/.test(u.hostname)) {
  console.error('Refusing: that is a local or temporary address. Use your permanent public URL.');
  process.exit(1);
}

(async () => {
  const out = 'umair-ahmad-qr.png';
  await QRCode.toFile(out, url, { width: 2048, margin: 4, errorCorrectionLevel: 'H', color: { dark: '#000000', light: '#ffffff' } });
  const png = PNG.sync.read(fs.readFileSync(out));
  const res = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  if (!res || res.data !== url) { console.error('DECODE CHECK FAILED', res && res.data); process.exit(2); }
  console.log(`OK: ${out} (${png.width}x${png.height}) decodes to ${res.data}`);
})();
