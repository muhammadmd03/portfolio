const sharp = require('sharp');

async function checkTshirt() {
  const { data, info } = await sharp('C:/Users/Muhammad/.gemini/antigravity-ide/brain/fb88eaf6-5fb6-4526-8d08-188410b6a1ab/clay_avatar_3d_1791586006958.jpg')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const width = info.width;
  // Check center column at y = 600, 700, 800, 900
  const x = Math.floor(width / 2);
  for (const y of [600, 700, 750, 800, 850, 900, 950, 1000]) {
    const idx = (y * width + x) * 3;
    console.log(`y=${y}: RGB(${data[idx]}, ${data[idx+1]}, ${data[idx+2]})`);
  }
}

checkTshirt().catch(console.error);
