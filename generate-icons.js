const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

function createIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  
  // Clear background (transparent)
  ctx.clearRect(0, 0, size, size);
  
  // Background - dark slate circle
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(size/2, size/2, size/2, 0, Math.PI * 2);
  ctx.fill();
  
  // Cyan ring
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, '#06b6d4');
  gradient.addColorStop(1, '#0891b2');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(size/2, size/2, size/2 - size/8, 0, Math.PI * 2);
  ctx.fill();
  
  // Inner dark circle
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(size/2, size/2, size/2 - size/5, 0, Math.PI * 2);
  ctx.fill();
  
  // Draw cursor/edit icon in cyan
  ctx.strokeStyle = '#06b6d4';
  ctx.fillStyle = '#06b6d4';
  ctx.lineWidth = Math.max(2, size / 20);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  
  const scale = size / 48;
  const centerX = size/2;
  const centerY = size/2;
  
  // Pencil line
  ctx.beginPath();
  ctx.moveTo(centerX - 6*scale, centerY + 6*scale);
  ctx.lineTo(centerX + 6*scale, centerY - 6*scale);
  ctx.stroke();
  
  // Pencil tip
  ctx.beginPath();
  ctx.moveTo(centerX + 3*scale, centerY - 9*scale);
  ctx.lineTo(centerX + 6*scale, centerY - 6*scale);
  ctx.lineTo(centerX + 9*scale, centerY - 9*scale);
  ctx.stroke();
  
  // Small square at bottom (representing element being edited)
  ctx.fillRect(centerX - 7*scale, centerY + 5*scale, 3*scale, 3*scale);
  
  return canvas;
}

// Generate icons in different sizes
const sizes = [16, 48, 128];
const outputDir = path.join(__dirname, 'chrome-extension');

sizes.forEach(size => {
  const canvas = createIcon(size);
  const buffer = canvas.toBuffer('image/png');
  const outputPath = path.join(outputDir, `icon${size}.png`);
  
  fs.writeFileSync(outputPath, buffer);
  console.log(`✓ Created icon${size}.png (${size}x${size})`);
});

console.log('\n✓ All PNG icons created successfully!');
console.log('Icons are saved in chrome-extension/ directory');




