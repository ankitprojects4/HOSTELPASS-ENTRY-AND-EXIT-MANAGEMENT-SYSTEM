import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const publicDir = path.resolve('public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// 1. Regular SVG icon
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4f46e5" />
      <stop offset="100%" stop-color="#1e1b4b" />
    </linearGradient>
    <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="100%" stop-color="#e2e8f0" />
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="100" fill="url(#bgGrad)" />
  
  <!-- Outer glowing badge circle -->
  <circle cx="256" cy="256" r="210" fill="none" stroke="#6366f1" stroke-width="8" stroke-dasharray="16 12" opacity="0.6" />
  
  <!-- Central hostel pass card -->
  <g transform="translate(106, 96)">
    <!-- Pass Card Base -->
    <rect width="300" height="320" rx="28" fill="url(#cardGrad)" filter="drop-shadow(0 20px 25px rgba(0,0,0,0.35))" />
    
    <!-- Top Card Header Band -->
    <path d="M 0 28 C 0 12.536 12.536 0 28 0 L 272 0 C 287.464 0 300 12.536 300 28 L 300 70 L 0 70 Z" fill="#4338ca" />
    <circle cx="45" cy="35" r="14" fill="#a5b4fc" />
    <rect x="75" y="24" width="120" height="10" rx="5" fill="#ffffff" />
    <rect x="75" y="40" width="70" height="7" rx="3.5" fill="#c7d2fe" />
    <rect x="235" y="26" width="45" height="18" rx="9" fill="#10b981" />
    
    <!-- Student / Building Gate Graphic -->
    <g transform="translate(30, 95)" fill="#334155">
      <!-- Building/Gate pillars -->
      <rect x="10" y="30" width="14" height="60" rx="3" fill="#64748b" />
      <rect x="56" y="30" width="14" height="60" rx="3" fill="#64748b" />
      <path d="M 0 30 L 40 5 L 80 30 Z" fill="#4f46e5" />
      <rect x="30" y="45" width="20" height="45" rx="2" fill="#0284c7" />
    </g>

    <!-- QR Code Graphic on Pass -->
    <g transform="translate(150, 95)">
      <rect width="115" height="115" rx="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="2" />
      <!-- Top-left finder -->
      <rect x="14" y="14" width="28" height="28" fill="#1e293b" rx="4" />
      <rect x="20" y="20" width="16" height="16" fill="#ffffff" rx="2" />
      <rect x="24" y="24" width="8" height="8" fill="#1e293b" rx="1" />
      
      <!-- Top-right finder -->
      <rect x="73" y="14" width="28" height="28" fill="#1e293b" rx="4" />
      <rect x="79" y="20" width="16" height="16" fill="#ffffff" rx="2" />
      <rect x="83" y="24" width="8" height="8" fill="#1e293b" rx="1" />
      
      <!-- Bottom-left finder -->
      <rect x="14" y="73" width="28" height="28" fill="#1e293b" rx="4" />
      <rect x="20" y="79" width="16" height="16" fill="#ffffff" rx="2" />
      <rect x="24" y="83" width="8" height="8" fill="#1e293b" rx="1" />
      
      <!-- QR Modules -->
      <rect x="52" y="18" width="8" height="8" fill="#1e293b" rx="1" />
      <rect x="52" y="34" width="8" height="8" fill="#1e293b" rx="1" />
      <rect x="52" y="52" width="8" height="8" fill="#1e293b" rx="1" />
      <rect x="73" y="52" width="8" height="8" fill="#1e293b" rx="1" />
      <rect x="90" y="52" width="8" height="8" fill="#1e293b" rx="1" />
      <rect x="52" y="73" width="8" height="8" fill="#1e293b" rx="1" />
      <rect x="73" y="73" width="8" height="8" fill="#1e293b" rx="1" />
      <rect x="90" y="73" width="8" height="8" fill="#1e293b" rx="1" />
      <rect x="73" y="90" width="8" height="8" fill="#1e293b" rx="1" />
    </g>

    <!-- Pass ID / Barcode Lines at bottom of card -->
    <rect x="30" y="235" width="240" height="8" rx="4" fill="#94a3b8" />
    <rect x="30" y="255" width="160" height="8" rx="4" fill="#cbd5e1" />
    <rect x="30" y="275" width="100" height="14" rx="4" fill="#4f46e5" />
    <text x="36" y="286" font-family="sans-serif" font-size="10" font-weight="bold" fill="#ffffff">PASS-ID: HP-2026</text>
  </g>
</svg>`;

// 2. Maskable SVG icon (Safe Zone padding: Central 80% circle, 15% outer margin)
const maskableSvgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="maskableBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4f46e5" />
      <stop offset="100%" stop-color="#1e1b4b" />
    </linearGradient>
    <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="100%" stop-color="#e2e8f0" />
    </linearGradient>
  </defs>
  <!-- Full bleed background for maskable circle/squircle crops -->
  <rect width="512" height="512" fill="url(#maskableBg)" />
  
  <!-- Scaled content centered within 70% safe zone to prevent clipping -->
  <g transform="translate(256, 256) scale(0.72) translate(-256, -256)">
    <circle cx="256" cy="256" r="210" fill="none" stroke="#6366f1" stroke-width="8" stroke-dasharray="16 12" opacity="0.6" />
    <g transform="translate(106, 96)">
      <rect width="300" height="320" rx="28" fill="url(#cardGrad)" filter="drop-shadow(0 20px 25px rgba(0,0,0,0.35))" />
      <path d="M 0 28 C 0 12.536 12.536 0 28 0 L 272 0 C 287.464 0 300 12.536 300 28 L 300 70 L 0 70 Z" fill="#4338ca" />
      <circle cx="45" cy="35" r="14" fill="#a5b4fc" />
      <rect x="75" y="24" width="120" height="10" rx="5" fill="#ffffff" />
      <rect x="75" y="40" width="70" height="7" rx="3.5" fill="#c7d2fe" />
      <rect x="235" y="26" width="45" height="18" rx="9" fill="#10b981" />
      
      <g transform="translate(30, 95)" fill="#334155">
        <rect x="10" y="30" width="14" height="60" rx="3" fill="#64748b" />
        <rect x="56" y="30" width="14" height="60" rx="3" fill="#64748b" />
        <path d="M 0 30 L 40 5 L 80 30 Z" fill="#4f46e5" />
        <rect x="30" y="45" width="20" height="45" rx="2" fill="#0284c7" />
      </g>

      <g transform="translate(150, 95)">
        <rect width="115" height="115" rx="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="2" />
        <rect x="14" y="14" width="28" height="28" fill="#1e293b" rx="4" />
        <rect x="20" y="20" width="16" height="16" fill="#ffffff" rx="2" />
        <rect x="24" y="24" width="8" height="8" fill="#1e293b" rx="1" />
        
        <rect x="73" y="14" width="28" height="28" fill="#1e293b" rx="4" />
        <rect x="79" y="20" width="16" height="16" fill="#ffffff" rx="2" />
        <rect x="83" y="24" width="8" height="8" fill="#1e293b" rx="1" />
        
        <rect x="14" y="73" width="28" height="28" fill="#1e293b" rx="4" />
        <rect x="20" y="79" width="16" height="16" fill="#ffffff" rx="2" />
        <rect x="24" y="83" width="8" height="8" fill="#1e293b" rx="1" />
        
        <rect x="52" y="18" width="8" height="8" fill="#1e293b" rx="1" />
        <rect x="52" y="34" width="8" height="8" fill="#1e293b" rx="1" />
        <rect x="52" y="52" width="8" height="8" fill="#1e293b" rx="1" />
        <rect x="73" y="52" width="8" height="8" fill="#1e293b" rx="1" />
        <rect x="90" y="52" width="8" height="8" fill="#1e293b" rx="1" />
        <rect x="52" y="73" width="8" height="8" fill="#1e293b" rx="1" />
        <rect x="73" y="73" width="8" height="8" fill="#1e293b" rx="1" />
        <rect x="90" y="73" width="8" height="8" fill="#1e293b" rx="1" />
        <rect x="73" y="90" width="8" height="8" fill="#1e293b" rx="1" />
      </g>

      <rect x="30" y="235" width="240" height="8" rx="4" fill="#94a3b8" />
      <rect x="30" y="255" width="160" height="8" rx="4" fill="#cbd5e1" />
      <rect x="30" y="275" width="100" height="14" rx="4" fill="#4f46e5" />
    </g>
  </g>
</svg>`;

async function generate() {
  fs.writeFileSync(path.join(publicDir, 'icon.svg'), svgContent, 'utf8');
  console.log('Written icon.svg');

  // Render 192x192 PNG
  await sharp(Buffer.from(svgContent))
    .resize(192, 192)
    .png()
    .toFile(path.join(publicDir, 'pwa-192x192.png'));
  console.log('Generated pwa-192x192.png');

  // Render 512x512 PNG
  await sharp(Buffer.from(svgContent))
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'pwa-512x512.png'));
  console.log('Generated pwa-512x512.png');

  // Render Maskable 512x512 PNG
  await sharp(Buffer.from(maskableSvgContent))
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'pwa-maskable-512x512.png'));
  console.log('Generated pwa-maskable-512x512.png');

  // Render Apple Touch Icon (180x180 PNG)
  await sharp(Buffer.from(svgContent))
    .resize(180, 180)
    .png()
    .toFile(path.join(publicDir, 'apple-touch-icon.png'));
  console.log('Generated apple-touch-icon.png');

  // Also write favicon.ico fallback (32x32 PNG inside ico)
  await sharp(Buffer.from(svgContent))
    .resize(32, 32)
    .png()
    .toFile(path.join(publicDir, 'favicon.png'));
  console.log('Generated favicon.png');
}

generate().catch(err => {
  console.error(err);
  process.exit(1);
});
