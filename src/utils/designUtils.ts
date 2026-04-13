import QRCode from 'qrcode';

export function generateQRCode(text: string, options: { size?: number; color?: string; bgColor?: string } = {}): Promise<string> {
  const { size = 300, color = '#000000', bgColor = '#ffffff' } = options;
  
  return QRCode.toDataURL(text, {
    width: size,
    margin: 2,
    color: {
      dark: color,
      light: bgColor,
    },
  });
}

export function generateQRCodeSVG(text: string, options: { size?: number; color?: string; bgColor?: string } = {}): Promise<string> {
  const { size = 300, color = '#000000', bgColor = '#ffffff' } = options;

  return QRCode.toString(text, {
    type: 'svg',
    width: size,
    margin: 2,
    color: {
      dark: color,
      light: bgColor,
    },
  });
}

export function generateGradient(color1: string, color2: string, angle: number = 45, type: 'linear' | 'radial' = 'linear'): string {
  if (type === 'radial') {
    return `radial-gradient(circle, ${color1}, ${color2})`;
  }
  return `linear-gradient(${angle}deg, ${color1}, ${color2})`;
}

export function checkContrast(color1: string, color2: string): { ratio: number; aa: boolean; aaa: boolean } {
  const lum1 = getLuminance(color1);
  const lum2 = getLuminance(color2);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  const ratio = (brightest + 0.05) / (darkest + 0.05);
  
  return {
    ratio,
    aa: ratio >= 4.5,
    aaa: ratio >= 7,
  };
}

function getLuminance(color: string): number {
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16) / 255;
  const g = parseInt(hex.substr(2, 2), 16) / 255;
  const b = parseInt(hex.substr(4, 2), 16) / 255;
  
  const toLinear = (c: number) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function generateFavicon(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const sizes = [16, 32, 48, 64];
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      
      // Draw all sizes in one ICO-like PNG
      ctx!.drawImage(img, 0, 0, 64, 64);
      
      canvas.toBlob(
        blob => blob ? resolve(blob) : reject('Favicon generation failed'),
        'image/png'
      );
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function generateBarcode(value: string, options: { width?: number; height?: number } = {}): Promise<string> {
  const { width = 520, height = 180 } = options;

  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas context unavailable'));
      return;
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const normalized = (value || '000000000000').replace(/\s+/g, '').slice(0, 64);
    const encoded = normalized
      .split('')
      .map((ch) => ch.charCodeAt(0).toString(2).padStart(8, '0'))
      .join('');

    const quietZone = 18;
    const barAreaWidth = width - quietZone * 2;
    const barHeight = height - 46;
    const bitWidth = Math.max(1, Math.floor(barAreaWidth / Math.max(encoded.length, 1)));
    let x = quietZone;

    ctx.fillStyle = '#111827';
    for (const bit of encoded) {
      if (x >= width - quietZone) break;
      if (bit === '1') {
        ctx.fillRect(x, 8, bitWidth, barHeight);
      }
      x += bitWidth;
    }

    ctx.font = '14px monospace';
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'center';
    ctx.fillText(normalized, width / 2, height - 14);

    resolve(canvas.toDataURL('image/png'));
  });
}
