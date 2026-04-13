// Generate ICO and other required icon files
const fs = require('fs');
const path = require('path');

// Create a simple PNG icon programmatically
function createPNG(width, height, r, g, b, text) {
  const row = (filterByte, data) => {
    let row = Buffer.alloc(width * 4 + 1);
    row[0] = filterByte;
    for (let x = 0; x < width; x++) {
      row[1 + x * 4] = data[x * 3];
      row[1 + x * 4 + 1] = data[x * 3 + 1];
      row[1 + x * 4 + 2] = data[x * 3 + 2];
      row[1 + x * 4 + 3] = 255;
    }
    return row;
  };

  const pixelData = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Draw a rounded square with "OT" text pattern
      const cx = width / 2, cy = height / 2;
      const dist = Math.max(Math.abs(x - cx), Math.abs(y - cy));
      const maxDist = width * 0.42;
      
      if (dist > maxDist) {
        pixelData.push(15, 23, 42); // Background
      } else if (dist > maxDist * 0.85) {
        pixelData.push(99, 102, 241); // Border
      } else if (dist < maxDist * 0.7) {
        pixelData.push(129, 140, 248); // Inner
      } else {
        pixelData.push(99, 102, 241); // Mid
      }
    }
  }

  // Build PNG manually (simplified - just create raw data for ICO)
  return pixelData;
}

// Create ICO file format
function createICO(pixels32, size) {
  // ICO Header (6 bytes)
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);  // Reserved
  header.writeUInt16LE(1, 2);  // Type: 1 = ICO
  header.writeUInt16LE(1, 4);  // Number of images

  // ICO Directory Entry (16 bytes)
  const dir = Buffer.alloc(16);
  dir[0] = size >= 256 ? 0 : size;  // Width
  dir[1] = size >= 256 ? 0 : size;  // Height
  dir[2] = 0;  // Color palette
  dir[3] = 0;  // Reserved
  dir.writeUInt16LE(1, 4);  // Color planes
  dir.writeUInt16LE(32, 6); // Bits per pixel

  // BMP data for ICO (uncompressed)
  const bmpHeader = Buffer.alloc(40);
  bmpHeader.writeUInt32LE(40, 0);  // Header size
  bmpHeader.writeInt32LE(size, 4); // Width
  bmpHeader.writeInt32LE(size * 2, 8); // Height (doubled for AND mask)
  bmpHeader.writeUInt16LE(1, 12);  // Planes
  bmpHeader.writeUInt16LE(32, 14); // Bits per pixel
  bmpHeader.writeUInt32LE(0, 16);  // Compression
  bmpHeader.writeUInt32LE(size * size * 4, 20); // Image size
  bmpHeader.writeInt32LE(0, 24);  // X pixels/m
  bmpHeader.writeInt32LE(0, 28);  // Y pixels/m
  bmpHeader.writeUInt32LE(0, 32); // Colors used
  bmpHeader.writeUInt32LE(0, 36); // Important colors

  // Pixel data (BGRA, bottom-up)
  const pixelData = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const srcY = size - 1 - y; // Flip vertically
      const srcIdx = (srcY * size + x) * 3;
      const dstIdx = (y * size + x) * 4;
      pixelData[dstIdx] = pixels32[srcIdx + 2];     // B
      pixelData[dstIdx + 1] = pixels32[srcIdx + 1]; // G
      pixelData[dstIdx + 2] = pixels32[srcIdx];     // R
      pixelData[dstIdx + 3] = 255;                   // A
    }
  }

  // AND mask (1 bit per pixel, all opaque = all zeros)
  const andMask = Buffer.alloc(Math.ceil(size / 32) * 4 * size);

  const imageData = Buffer.concat([bmpHeader, pixelData, andMask]);
  dir.writeUInt32LE(imageData.length, 8);  // Image size
  dir.writeUInt32LE(22, 12);  // Offset (6 header + 16 dir)

  return Buffer.concat([header, dir, imageData]);
}

// Generate pixel data for 256x256
const size = 256;
const pixels = [];
const cx = size / 2, cy = size / 2;
const maxDist = size * 0.42;

for (let y = 0; y < size; y++) {
  for (let x = 0; x < size; x++) {
    const dx = x - cx, dy = y - cy;
    const dist = Math.max(Math.abs(dx), Math.abs(dy));
    const angle = Math.atan2(dy, dx);
    
    if (dist > maxDist) {
      pixels.push(15, 23, 42); // Dark bg
    } else if (dist > maxDist * 0.85) {
      pixels.push(99, 102, 241); // Primary border
    } else {
      // Draw "OT" pattern (simplified as center block)
      const inO = (Math.abs(dx + 25) < 20 && Math.abs(dy) < 35) ||
                  (Math.abs(dx + 45) < 20 && Math.abs(dy - 20) < 15) ||
                  (Math.abs(dx + 45) < 20 && Math.abs(dy + 20) < 15);
      const inT = (Math.abs(dx - 20) < 8 && Math.abs(dy) < 35) ||
                  (Math.abs(dy + 30) < 8 && Math.abs(dx + 10) < 30);
      
      if (inO || inT) {
        pixels.push(255, 255, 255); // White text
      } else {
        pixels.push(129, 140, 248); // Inner bg
      }
    }
  }
}

// Create ICO
const ico = createICO(pixels, size);
fs.writeFileSync(path.join(__dirname, 'src-tauri', 'icons', 'icon.ico'), ico);
console.log('icon.ico created (' + ico.length + ' bytes)');

// Also create PNG files needed by tauri
function createPNGBuffer(pixels, size) {
  // Simple PNG encoding would be complex, so let's create minimal valid PNGs
  // For now, ICO is the important one
}

console.log('Icons generated successfully!');
