const sharp = require('sharp');
const fs = require('fs');

const src = 'C:/Users/Muhammad/.gemini/antigravity-ide/brain/fb88eaf6-5fb6-4526-8d08-188410b6a1ab/clay_avatar_3d_1791586006958.jpg';

async function processAvatar() {
  const { data, info } = await sharp(src).raw().toBuffer({ resolveWithObject: true });
  const width = info.width;
  const height = info.height;
  
  // Find minX and maxX for each row y
  const bounds = [];
  for (let y = 0; y < height; y++) {
    let minX = -1, maxX = -1;
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 3;
      const r = data[idx], g = data[idx+1], b = data[idx+2];
      // Brightness threshold for character detection
      if (r > 20 || g > 20 || b > 20) {
        if (minX === -1) minX = x;
        maxX = x;
      }
    }
    bounds.push({ minX, maxX });
  }

  // Flood fill from corners and outer borders
  const visited = new Uint8Array(width * height);
  const queue = [];

  const isBgSeed = (x, y) => {
    const idx = (y * width + x) * 3;
    const r = data[idx], g = data[idx+1], b = data[idx+2];
    return (r < 22 && g < 22 && b < 22);
  };

  // Seed top, left and right edges all the way down
  for (let x = 0; x < width; x++) {
    if (isBgSeed(x, 0)) { visited[0 * width + x] = 1; queue.push(x, 0); }
  }
  for (let y = 0; y < height; y++) {
    // left border
    if (isBgSeed(0, y)) { visited[y * width + 0] = 1; queue.push(0, y); }
    // right border
    if (isBgSeed(width - 1, y)) { visited[y * width + (width - 1)] = 1; queue.push(width - 1, y); }
  }

  // BFS
  let head = 0;
  while (head < queue.length) {
    const cx = queue[head++];
    const cy = queue[head++];

    const b = bounds[cy];
    // Don't leak into center torso
    const minSafeX = b.minX !== -1 ? b.minX : width;
    const maxSafeX = b.maxX !== -1 ? b.maxX : 0;

    const neighbors = [
      [cx + 1, cy],
      [cx - 1, cy],
      [cx, cy + 1],
      [cx, cy - 1]
    ];

    for (const [nx, ny] of neighbors) {
      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        const nidx = ny * width + nx;
        if (!visited[nidx] && isBgSeed(nx, ny)) {
          // If in the lower half (y > 700), prevent crossing into character's torso
          if (ny > 700 && nx > minSafeX + 15 && nx < maxSafeX - 15) {
            continue;
          }
          visited[nidx] = 1;
          queue.push(nx, ny);
        }
      }
    }
  }

  const rgba = Buffer.alloc(width * height * 4);
  const fadeStartY = 750; // smooth vertical fade below 750 down to 1024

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

      const pidx = y * width + x;
      const isExterior = visited[pidx] === 1;

      let alpha = 255;

      if (isExterior) {
        alpha = 0;
      } else {
        // Antialiasing for exterior edge pixels
        const maxVal = Math.max(r, g, b);
        let extCount = 0;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const sx = x + dx;
            const sy = y + dy;
            if (sx >= 0 && sx < width && sy >= 0 && sy < height) {
              if (visited[sy * width + sx] === 1) extCount++;
            }
          }
        }
        if (extCount > 0 && maxVal < 45) {
          alpha = Math.min(255, Math.round((maxVal / 45) * 255));
        }
      }

      // Smooth vertical fade at the bottom of the jacket
      if (y > fadeStartY && alpha > 0) {
        const progress = Math.min(1, Math.max(0, (y - fadeStartY) / (height - fadeStartY)));
        // Cosine fade curve
        const fadeMultiplier = Math.cos(progress * Math.PI * 0.5);
        alpha = Math.round(alpha * fadeMultiplier);
      }

      rgba[outIdx + 3] = alpha;
    }
  }

  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile('public/avatar.png');

  fs.copyFileSync('public/avatar.png', 'public/image_12.png');
  console.log('✓ Successfully processed and saved public/avatar.png and public/image_12.png');
}

processAvatar().catch(console.error);
