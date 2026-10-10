const sharp = require('sharp');
const fs = require('fs');

const src = 'C:/Users/Muhammad/.gemini/antigravity-ide/brain/fb88eaf6-5fb6-4526-8d08-188410b6a1ab/clay_avatar_3d_1791586006958.jpg';

async function testTransparency() {
  const { data, info } = await sharp(src).raw().toBuffer({ resolveWithObject: true });
  const width = info.width;
  const height = info.height;
  
  // Create an RGBA buffer
  const rgba = Buffer.alloc(width * height * 4);
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 3;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      
      const outIdx = (y * width + x) * 4;
      rgba[outIdx] = r;
      rgba[outIdx + 1] = g;
      rgba[outIdx + 2] = b;
      
      // Calculate brightness / max component
      const maxVal = Math.max(r, g, b);
      
      // If pure black / dark background
      if (maxVal < 6) {
        rgba[outIdx + 3] = 0;
      } else if (maxVal < 25) {
        // smooth ramp for anti-aliasing edges
        rgba[outIdx + 3] = Math.round(((maxVal - 5) / 20) * 255);
      } else {
        rgba[outIdx + 3] = 255;
      }
    }
  }
  
  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .png()
    .toFile('public/test-avatar-transparent.png');
    
  console.log('Saved test-avatar-transparent.png');
}

testTransparency().catch(console.error);
