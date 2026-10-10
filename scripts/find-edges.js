const sharp = require('sharp');

async function findEdges() {
  const { data, info } = await sharp('C:/Users/Muhammad/.gemini/antigravity-ide/brain/fb88eaf6-5fb6-4526-8d08-188410b6a1ab/clay_avatar_3d_1791586006958.jpg')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const width = info.width;
  for (let y = 600; y < 1000; y += 50) {
    let minX = -1, maxX = -1;
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 3;
      const r = data[idx], g = data[idx+1], b = data[idx+2];
      if (r > 25 || g > 25 || b > 25) {
        if (minX === -1) minX = x;
        maxX = x;
      }
    }
    console.log(`y=${y}: minX=${minX}, maxX=${maxX}`);
  }
}

findEdges().catch(console.error);
