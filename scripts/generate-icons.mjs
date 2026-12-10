import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const SOURCE_LOGO = path.resolve('public/assets/aistudio/kg_log_5b02f426.jpeg');
const PUBLIC_DIR = path.resolve('public');
const ANDROID_RES_DIR = path.resolve('android/app/src/main/res');

async function makeSquareIcon(size, paddingRatio = 0.12) {
  const innerSize = Math.round(size * (1 - paddingRatio * 2));
  const logoBuffer = await sharp(SOURCE_LOGO)
    .resize(innerSize, innerSize, {
      fit: 'contain',
      background: { r: 6, g: 78, b: 59, alpha: 1 }
    })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 6, g: 78, b: 59, alpha: 1 } // #064e3b emerald brand
    }
  })
    .composite([{ input: logoBuffer, gravity: 'center' }])
    .png()
    .toBuffer();
}

async function run() {
  if (!fs.existsSync(SOURCE_LOGO)) {
    throw new Error(`Missing source logo: ${SOURCE_LOGO}`);
  }

  const targets = [
    { file: path.join(PUBLIC_DIR, 'pwa-192x192.png'), size: 192, pad: 0.08 },
    { file: path.join(PUBLIC_DIR, 'pwa-512x512.png'), size: 512, pad: 0.08 },
    { file: path.join(PUBLIC_DIR, 'pwa-maskable-512x512.png'), size: 512, pad: 0.16 },
    { file: path.join(PUBLIC_DIR, 'apple-touch-icon.png'), size: 180, pad: 0.08 },
    { file: path.join(PUBLIC_DIR, 'favicon.png'), size: 64, pad: 0.04 }
  ];

  for (const t of targets) {
    const buf = await makeSquareIcon(t.size, t.pad);
    fs.writeFileSync(t.file, buf);
    console.log(`Generated ${path.relative(process.cwd(), t.file)} (${t.size}x${t.size})`);
  }

  // Also sync Android mipmap launcher icons if android/ res dir exists
  if (fs.existsSync(ANDROID_RES_DIR)) {
    const mipmaps = [
      { dir: 'mipmap-mdpi', size: 48, fgSize: 108 },
      { dir: 'mipmap-hdpi', size: 72, fgSize: 162 },
      { dir: 'mipmap-xhdpi', size: 96, fgSize: 216 },
      { dir: 'mipmap-xxhdpi', size: 144, fgSize: 324 },
      { dir: 'mipmap-xxxhdpi', size: 192, fgSize: 432 }
    ];
    for (const m of mipmaps) {
      const mDir = path.join(ANDROID_RES_DIR, m.dir);
      if (!fs.existsSync(mDir)) fs.mkdirSync(mDir, { recursive: true });
      fs.writeFileSync(path.join(mDir, 'ic_launcher.png'), await makeSquareIcon(m.size, 0.08));
      fs.writeFileSync(path.join(mDir, 'ic_launcher_round.png'), await makeSquareIcon(m.size, 0.1));
      fs.writeFileSync(path.join(mDir, 'ic_launcher_foreground.png'), await makeSquareIcon(m.fgSize, 0.18));
      console.log(`Updated Android icons in ${m.dir}`);
    }
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
