import { PDFDocument, degrees, rgb } from 'pdf-lib';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';

GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.mjs', import.meta.url).toString();

function uint8ArrayToBlob(uint8: Uint8Array, type: string = 'application/pdf'): Blob {
  const normalized = new Uint8Array(uint8);
  return new Blob([normalized], { type });
}

export async function mergePDFs(files: File[]): Promise<Blob> {
  const mergedPdf = await PDFDocument.create();
  
  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const pdf = await PDFDocument.load(bytes);
    const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    pages.forEach(page => mergedPdf.addPage(page));
  }
  
  return uint8ArrayToBlob(await mergedPdf.save());
}

export async function splitPDF(file: File, pages: number[]): Promise<Blob[]> {
  const bytes = await file.arrayBuffer();
  const pdf = await PDFDocument.load(bytes);
  const splitPdfs: Blob[] = [];
  
  for (const pageNum of pages) {
    const newPdf = await PDFDocument.create();
    const [page] = await newPdf.copyPages(pdf, [pageNum - 1]);
    newPdf.addPage(page);
    splitPdfs.push(uint8ArrayToBlob(await newPdf.save()));
  }
  
  return splitPdfs;
}

export async function rotatePDF(file: File, degrees_rotation: number, pages?: number[]): Promise<Blob> {
  const bytes = await file.arrayBuffer();
  const pdf = await PDFDocument.load(bytes);
  
  const pdfPages = pdf.getPages();
  const pagesToRotate = pages || pdfPages.map((_, i) => i + 1);
  
  pagesToRotate.forEach(pageNum => {
    const page = pdfPages[pageNum - 1];
    const currentRotation = page.getRotation().angle;
    page.setRotation(degrees(currentRotation + degrees_rotation));
  });
  
  return uint8ArrayToBlob(await pdf.save());
}

export async function reorderPDF(file: File, order: number[]): Promise<Blob> {
  const bytes = await file.arrayBuffer();
  const pdf = await PDFDocument.load(bytes);
  const newPdf = await PDFDocument.create();
  
  const copiedPages = await newPdf.copyPages(pdf, order.map(i => i - 1));
  copiedPages.forEach(page => newPdf.addPage(page));
  
  return uint8ArrayToBlob(await newPdf.save());
}

export async function compressPDF(file: File): Promise<Blob> {
  const bytes = await file.arrayBuffer();
  const pdf = await PDFDocument.load(bytes, { 
    ignoreEncryption: true,
  });
  
  return uint8ArrayToBlob(await pdf.save({ useObjectStreams: true }));
}

export async function addWatermark(file: File, text: string): Promise<Blob> {
  const bytes = await file.arrayBuffer();
  const pdf = await PDFDocument.load(bytes);
  const pages = pdf.getPages();
  
  for (const page of pages) {
    const { width, height } = page.getSize();
    page.drawText(text, {
      x: width / 2 - 100,
      y: height / 2,
      size: 50,
      opacity: 0.3,
      color: rgb(0.5, 0.5, 0.5),
    });
  }
  
  return uint8ArrayToBlob(await pdf.save());
}

export async function addPageNumbers(file: File): Promise<Blob> {
  const bytes = await file.arrayBuffer();
  const pdf = await PDFDocument.load(bytes);
  const pages = pdf.getPages();
  
  pages.forEach((page, index) => {
    const { width } = page.getSize();
    page.drawText(`${index + 1}`, {
      x: width - 50,
      y: 30,
      size: 12,
      color: rgb(0.3, 0.3, 0.3),
    });
  });
  
  return uint8ArrayToBlob(await pdf.save());
}

export async function pdfToImages(file: File): Promise<Blob[]> {
  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = getDocument({ data });
  const pdf = await loadingTask.promise;
  const images: Blob[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 1.5 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable');

    await page.render({ canvasContext: ctx, viewport }).promise;

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error('Falha ao renderizar pagina em imagem'));
      }, 'image/png');
    });

    images.push(blob);
  }

  return images;
}

export async function imagesToPDF(files: File[]): Promise<Blob> {
  const pdfDoc = await PDFDocument.create();

  const toPngBytes = async (file: File): Promise<Uint8Array> => {
    const url = URL.createObjectURL(file);

    try {
      const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Falha ao carregar imagem para PDF'));
        img.src = url;
      });

      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth || image.width;
      canvas.height = image.naturalHeight || image.height;

      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context unavailable');

      ctx.drawImage(image, 0, 0);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => {
          if (result) resolve(result);
          else reject(new Error('Falha ao converter imagem para PNG'));
        }, 'image/png');
      });

      return new Uint8Array(await blob.arrayBuffer());
    } finally {
      URL.revokeObjectURL(url);
    }
  };
  
  for (const file of files) {
    const bytes = await file.arrayBuffer();
    let image;

    if (file.type === 'image/png') {
      image = await pdfDoc.embedPng(bytes);
    } else if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
      image = await pdfDoc.embedJpg(bytes);
    } else {
      const pngBytes = await toPngBytes(file);
      image = await pdfDoc.embedPng(pngBytes);
    }
    
    const page = pdfDoc.addPage([image.width, image.height]);
    page.drawImage(image, {
      x: 0,
      y: 0,
      width: image.width,
      height: image.height,
    });
  }
  
  return uint8ArrayToBlob(await pdfDoc.save());
}
