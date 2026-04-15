/**
 * Resizes root icon.png into Android mipmaps and iOS AppIcon.appiconset.
 * Run: node scripts/generate-app-icons.js
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const root = path.join(__dirname, '..');
const src = path.join(root, 'icon.png');

async function resizeTo(dst, sizePx) {
  await sharp(src)
    .resize(sizePx, sizePx, { fit: 'cover' })
    .png()
    .toFile(dst);
}

async function main() {
  if (!fs.existsSync(src)) {
    console.error('Missing', src);
    process.exit(1);
  }

  const android = [
    ['mipmap-mdpi', 48],
    ['mipmap-hdpi', 72],
    ['mipmap-xhdpi', 96],
    ['mipmap-xxhdpi', 144],
    ['mipmap-xxxhdpi', 192],
  ];

  for (const [folder, size] of android) {
    const dir = path.join(root, 'android/app/src/main/res', folder);
    fs.mkdirSync(dir, { recursive: true });
    await resizeTo(path.join(dir, 'ic_launcher.png'), size);
    await resizeTo(path.join(dir, 'ic_launcher_round.png'), size);
    console.log('Wrote Android', folder, size);
  }

  const iosDir = path.join(
    root,
    'ios/DotYearWallpaper/Images.xcassets/AppIcon.appiconset',
  );
  fs.mkdirSync(iosDir, { recursive: true });

  const iosAssets = [
    { file: 'Icon-20@2x.png', px: 40 },
    { file: 'Icon-20@3x.png', px: 60 },
    { file: 'Icon-29@2x.png', px: 58 },
    { file: 'Icon-29@3x.png', px: 87 },
    { file: 'Icon-40@2x.png', px: 80 },
    { file: 'Icon-40@3x.png', px: 120 },
    { file: 'Icon-60@2x.png', px: 120 },
    { file: 'Icon-60@3x.png', px: 180 },
    { file: 'Icon-1024.png', px: 1024 },
  ];

  for (const { file, px } of iosAssets) {
    await resizeTo(path.join(iosDir, file), px);
    console.log('Wrote iOS', file, px);
  }

  const contents = {
    images: [
      {
        size: '20x20',
        idiom: 'iphone',
        filename: 'Icon-20@2x.png',
        scale: '2x',
      },
      {
        size: '20x20',
        idiom: 'iphone',
        filename: 'Icon-20@3x.png',
        scale: '3x',
      },
      {
        size: '29x29',
        idiom: 'iphone',
        filename: 'Icon-29@2x.png',
        scale: '2x',
      },
      {
        size: '29x29',
        idiom: 'iphone',
        filename: 'Icon-29@3x.png',
        scale: '3x',
      },
      {
        size: '40x40',
        idiom: 'iphone',
        filename: 'Icon-40@2x.png',
        scale: '2x',
      },
      {
        size: '40x40',
        idiom: 'iphone',
        filename: 'Icon-40@3x.png',
        scale: '3x',
      },
      {
        size: '60x60',
        idiom: 'iphone',
        filename: 'Icon-60@2x.png',
        scale: '2x',
      },
      {
        size: '60x60',
        idiom: 'iphone',
        filename: 'Icon-60@3x.png',
        scale: '3x',
      },
      {
        size: '1024x1024',
        idiom: 'ios-marketing',
        filename: 'Icon-1024.png',
        scale: '1x',
      },
    ],
    info: {
      author: 'xcode',
      version: 1,
    },
  };

  fs.writeFileSync(
    path.join(iosDir, 'Contents.json'),
    JSON.stringify(contents, null, 2) + '\n',
  );
  console.log('Updated AppIcon Contents.json');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
