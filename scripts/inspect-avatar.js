const sharp = require('sharp');

async function main() {
  const meta = await sharp('public/avatar.png').metadata();
  console.log('Original avatar:', meta.width, 'x', meta.height, 'channels:', meta.channels, 'hasAlpha:', meta.hasAlpha);
}

main().catch(console.error);
