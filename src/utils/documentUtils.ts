import * as XLSX from 'xlsx';
import mammoth from 'mammoth';
import JSZip from 'jszip';
import jsPDF from 'jspdf';
import { marked } from 'marked';

export async function wordToText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

export async function wordToHTML(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.convertToHtml({ arrayBuffer });
  return result.value;
}

export async function wordToPDF(file: File): Promise<Blob> {
  const text = await wordToText(file);
  return textToPDF(text);
}

async function extractTextFromDocx(arrayBuffer: ArrayBuffer): Promise<string> {
  const zip = await loadZip(arrayBuffer);
  const documentXml = zip['word/document.xml'];
  if (!documentXml) return '';
  
  const parser = new DOMParser();
  const doc = parser.parseFromString(documentXml, 'text/xml');
  const paragraphs = doc.getElementsByTagName('w:t');
  const texts = Array.from(paragraphs).map(p => p.textContent || '');
  return texts.join(' ');
}

async function loadZip(arrayBuffer: ArrayBuffer): Promise<Record<string, string>> {
  const zip = await JSZip.loadAsync(arrayBuffer);
  const output: Record<string, string> = {};

  const entries = Object.keys(zip.files);
  for (const name of entries) {
    if (!zip.files[name].dir) {
      output[name] = await zip.files[name].async('text');
    }
  }

  return output;
}

export async function excelToCSV(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  return XLSX.utils.sheet_to_csv(firstSheet);
}

export async function excelToJSON(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
  return JSON.stringify(data, null, 2);
}

export function csvToExcel(csvText: string): Blob {
  const rows = csvText.split('\n').map(row => row.split(','));
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export function csvToJSON(csvText: string): string {
  const lines = csvText.trim().split('\n');
  const headers = lines[0].split(',');
  const data = lines.slice(1).map(line => {
    const values = line.split(',');
    const obj: Record<string, string> = {};
    headers.forEach((header, i) => {
      obj[header.trim()] = values[i]?.trim() || '';
    });
    return obj;
  });
  return JSON.stringify(data, null, 2);
}

export function jsonToCSV(jsonText: string): string {
  const data = JSON.parse(jsonText);
  if (!Array.isArray(data) || data.length === 0) return '';
  
  const headers = Object.keys(data[0]);
  const rows = data.map(row => headers.map(h => `"${row[h] || ''}"`).join(','));
  return [headers.join(','), ...rows].join('\n');
}

export function jsonToExcel(jsonText: string): Blob {
  const data = JSON.parse(jsonText);
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export function mergeCSV(files: File[]): Promise<string> {
  return new Promise(async (resolve, reject) => {
    try {
      let merged = '';
      let isFirst = true;
      
      for (const file of files) {
        const text = await file.text();
        const lines = text.split('\n');
        
        if (isFirst) {
          merged += text;
          isFirst = false;
        } else {
          // Skip header row for subsequent files
          merged += '\n' + lines.slice(1).join('\n');
        }
      }
      
      resolve(merged);
    } catch (e) {
      reject(e);
    }
  });
}

export async function markdownToHTML(text: string): Promise<string> {
  return marked.parse(text || '', {
    gfm: true,
    breaks: true,
    async: false,
  }) as string;
}

export function textToPDF(text: string): Blob {
  const sanitizeForPdf = (input: string) => {
    return (input || '')
      .replace(/[\u00a0]/g, ' ')
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/[–—]/g, '-')
      .replace(/…/g, '...')
      .replace(/[→⇒]/g, '->')
      .replace(/[←⇐]/g, '<-')
      .replace(/[•◦▪]/g, '-')
      .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
      .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, '');
  };

  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(11);

  const margin = 12;
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const maxWidth = pageWidth - margin * 2;
  const lineHeight = 6;

  const safeText = sanitizeForPdf((text || '').replace(/\r\n/g, '\n'));
  const paragraphs = safeText.split('\n');
  let y = 16;

  for (const paragraph of paragraphs) {
    const lines = pdf.splitTextToSize(paragraph || ' ', maxWidth) as string[];

    for (const line of lines) {
      if (y > pageHeight - margin) {
        pdf.addPage();
        y = 16;
      }
      pdf.text(line, margin, y);
      y += lineHeight;
    }

    y += 1.5;
  }

  const arrayBuffer = pdf.output('arraybuffer');
  return new Blob([arrayBuffer], { type: 'application/pdf' });
}

export async function htmlToPDF(html: string): Promise<Blob> {
  const normalized = (html || '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(h[1-6]|p|div|li|tr|blockquote|pre|ul|ol|table)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\t/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const textarea = document.createElement('textarea');
  textarea.innerHTML = normalized;
  const plainText = textarea.value;

  return textToPDF(plainText);
}

export async function markdownToPDF(markdown: string): Promise<Blob> {
  const html = await markdownToHTML(markdown || '');
  return htmlToPDF(html || '');
}
