// Temporary file copy utility — run manually: node scripts/copy-avatar.js
const fs = require('fs');
const src = 'C:/Users/Muhammad/.gemini/antigravity-ide/brain/7adb9f6e-3dd6-41f2-a93c-5e684f00b883/.user_uploaded/media_1791584716998.png';
const dest = 'public/avatar.png';
fs.copyFileSync(src, dest);
console.log('✓ Copied avatar.png to public/');
