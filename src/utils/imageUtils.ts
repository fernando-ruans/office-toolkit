export function compressImage(file: File, quality: number = 0.7): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx!.drawImage(img, 0, 0);
      canvas.toBlob(
        blob => blob ? resolve(blob) : reject('Compression failed'),
        'image/jpeg',
        quality
      );
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function resizeImage(file: File, width: number, height?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const aspectRatio = img.width / img.height;
      canvas.width = width;
      canvas.height = height || width / aspectRatio;
      const ctx = canvas.getContext('2d');
      ctx!.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        blob => blob ? resolve(blob) : reject('Resize failed'),
        file.type
      );
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function rotateImage(file: File, degrees: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (degrees === 90 || degrees === 270) {
        canvas.width = img.height;
        canvas.height = img.width;
      } else {
        canvas.width = img.width;
        canvas.height = img.height;
      }
      
      ctx!.translate(canvas.width / 2, canvas.height / 2);
      ctx!.rotate((degrees * Math.PI) / 180);
      ctx!.drawImage(img, -img.width / 2, -img.height / 2);
      
      canvas.toBlob(
        blob => blob ? resolve(blob) : reject('Rotate failed'),
        file.type
      );
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function flipImage(file: File, horizontal: boolean): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      
      if (horizontal) {
        ctx!.translate(canvas.width, 0);
        ctx!.scale(-1, 1);
      } else {
        ctx!.translate(0, canvas.height);
        ctx!.scale(1, -1);
      }
      
      ctx!.drawImage(img, 0, 0);
      canvas.toBlob(
        blob => blob ? resolve(blob) : reject('Flip failed'),
        file.type
      );
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function convertImageFormat(file: File, format: 'png' | 'jpg' | 'webp' | 'bmp'): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      
      if (format === 'jpg' || format === 'bmp') {
        ctx!.fillStyle = '#FFFFFF';
        ctx!.fillRect(0, 0, canvas.width, canvas.height);
      }
      
      ctx!.drawImage(img, 0, 0);
      const mime = format === 'jpg' ? 'image/jpeg' : format === 'bmp' ? 'image/bmp' : `image/${format}`;
      canvas.toBlob(
        blob => blob ? resolve(blob) : reject('Convert failed'),
        mime
      );
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function cropImage(file: File, x: number, y: number, width: number, height: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx!.drawImage(img, x, y, width, height, 0, 0, width, height);
      canvas.toBlob(
        blob => blob ? resolve(blob) : reject('Crop failed'),
        file.type
      );
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function removeEXIF(file: File): Promise<Blob> {
  // Simple approach: reload through canvas to strip metadata
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx!.drawImage(img, 0, 0);
      canvas.toBlob(
        blob => blob ? resolve(blob) : reject('Remove EXIF failed'),
        file.type
      );
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function imageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function extractColors(file: File, maxColors: number = 10): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 50;
      canvas.height = 50;
      const ctx = canvas.getContext('2d');
      ctx!.drawImage(img, 0, 0, 50, 50);
      const imageData = ctx!.getImageData(0, 0, 50, 50);
      const data = imageData.data;
      
      const colorMap = new Map<string, number>();
      for (let i = 0; i < data.length; i += 4) {
        const r = Math.round(data[i] / 32) * 32;
        const g = Math.round(data[i + 1] / 32) * 32;
        const b = Math.round(data[i + 2] / 32) * 32;
        const color = `#${r.toString(16).padStart(2,'0')}${g.toString(16).padStart(2,'0')}${b.toString(16).padStart(2,'0')}`;
        colorMap.set(color, (colorMap.get(color) || 0) + 1);
      }
      
      const colors = Array.from(colorMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, maxColors)
        .map(([color]) => color);
      
      resolve(colors);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function svgToPng(file: File, width?: number, height?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const svg = reader.result as string;
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = width || img.width || 1024;
        canvas.height = height || img.height || 1024;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject('Canvas context unavailable');
          return;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(blob => blob ? resolve(blob) : reject('SVG convert failed'), 'image/png');
      };

      img.onerror = () => reject('SVG load failed');
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    };

    reader.onerror = () => reject('SVG read failed');
    reader.readAsText(file);
  });
}

export function removeBackgroundSimple(file: File, threshold: number = 240): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject('Canvas context unavailable');
        return;
      }

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const average = (r + g + b) / 3;

        if (average >= threshold) {
          data[i + 3] = 0;
        }
      }

      ctx.putImageData(imageData, 0, 0);
      canvas.toBlob(blob => blob ? resolve(blob) : reject('Background removal failed'), 'image/png');
    };

    img.onerror = () => reject('Image load failed');
    img.src = URL.createObjectURL(file);
  });
}

export async function bulkResizeImages(files: File[], width: number, height?: number): Promise<Blob[]> {
  const output: Blob[] = [];
  for (const file of files) {
    output.push(await resizeImage(file, width, height));
  }
  return output;
}
