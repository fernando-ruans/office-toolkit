import { useEffect, useMemo, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Play } from 'lucide-react';
import { tools } from '../data/tools';
import DropZone, { FilePreview } from '../components/DropZone';
import ProcessingBar, { ResultDisplay } from '../components/ProcessingBar';
import { useApp } from '../store/AppContext';
import {
  addPageNumbers,
  addWatermark,
  compressPDF,
  imagesToPDF,
  mergePDFs,
  pdfToImages,
  reorderPDF,
  rotatePDF,
  splitPDF,
} from '../utils/pdfUtils';
import {
  bulkResizeImages,
  compressImage,
  convertImageFormat,
  cropImage,
  extractColors,
  removeBackgroundSimple,
  removeEXIF,
  resizeImage,
  rotateImage,
  svgToPng,
} from '../utils/imageUtils';
import {
  convertCase,
  countWords,
  findAndReplace,
  formatJSON,
  formatXML,
  generateLoremIpsum,
  removeDuplicateLines,
  sortLines,
  testRegex,
  textToSlug,
} from '../utils/textUtils';
import {
  base64Decode,
  base64Encode,
  decodeJWT,
  decryptText,
  encryptText,
  generateHash,
  generatePassword,
  generateUUID,
  urlDecode,
  urlEncode,
} from '../utils/securityUtils';
import {
  checkContrast,
  generateBarcode,
  generateFavicon,
  generateGradient,
  generateQRCode,
  generateQRCodeSVG,
} from '../utils/designUtils';
import {
  csvToExcel,
  csvToJSON,
  excelToCSV,
  excelToJSON,
  htmlToPDF,
  jsonToCSV,
  jsonToExcel,
  markdownToHTML,
  markdownToPDF,
  mergeCSV,
  textToPDF,
  wordToHTML,
  wordToPDF,
  wordToText,
} from '../utils/documentUtils';
import { saveBlobWithDialog, saveTextWithDialog } from '../utils/downloadUtils';

type ToolResult = {
  success: boolean;
  message: string;
  blobs?: Blob[];
  text?: string;
};

function getMimeExtension(blob: Blob): string {
  if (blob.type.includes('pdf')) return 'pdf';
  if (blob.type.includes('png')) return 'png';
  if (blob.type.includes('jpeg') || blob.type.includes('jpg')) return 'jpg';
  if (blob.type.includes('webp')) return 'webp';
  if (blob.type.includes('bmp')) return 'bmp';
  if (blob.type.includes('json')) return 'json';
  if (blob.type.includes('csv')) return 'csv';
  if (blob.type.includes('sheet')) return 'xlsx';
  if (blob.type.includes('html')) return 'html';
  return 'bin';
}

function getTextOutputName(toolId: string): string {
  switch (toolId) {
    case 'excel-to-csv':
    case 'json-to-csv':
    case 'merge-csv':
      return 'output.csv';
    case 'excel-to-json':
    case 'csv-to-json':
    case 'json-formatter':
    case 'regex-tester':
      return 'output.json';
    case 'word-to-html':
    case 'md-to-html':
      return 'output.html';
    case 'text-to-slug':
    case 'find-replace':
    case 'case-converter':
    case 'remove-duplicates':
    case 'sort-lines':
      return 'output.txt';
    default:
      return 'output.txt';
  }
}

async function readTextFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  if (bytes.length >= 2) {
    if (bytes[0] === 0xff && bytes[1] === 0xfe) {
      return new TextDecoder('utf-16le').decode(bytes.subarray(2));
    }
    if (bytes[0] === 0xfe && bytes[1] === 0xff) {
      return new TextDecoder('utf-16be').decode(bytes.subarray(2));
    }
  }

  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return new TextDecoder('utf-8').decode(bytes.subarray(3));
  }

  const sampleSize = Math.min(bytes.length, 4096);
  let oddNulls = 0;
  let evenNulls = 0;

  for (let i = 0; i < sampleSize; i++) {
    if (bytes[i] === 0) {
      if (i % 2 === 0) evenNulls++;
      else oddNulls++;
    }
  }

  const threshold = sampleSize > 0 ? sampleSize * 0.2 : 0;
  if (oddNulls > threshold) return new TextDecoder('utf-16le').decode(bytes);
  if (evenNulls > threshold) return new TextDecoder('utf-16be').decode(bytes);

  const utf8Text = new TextDecoder('utf-8').decode(bytes);
  const utf8Errors = (utf8Text.match(/�/g) || []).length;

  if (utf8Errors === 0) return utf8Text;

  const latin1Text = new TextDecoder('windows-1252').decode(bytes);
  const latin1Errors = (latin1Text.match(/�/g) || []).length;

  return latin1Errors <= utf8Errors ? latin1Text : utf8Text;
}

async function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve({ width: image.width, height: image.height });
    image.onerror = () => reject(new Error('Falha ao carregar imagem para recorte'));
    image.src = URL.createObjectURL(file);
  });
}

export default function ToolPage() {
  const { toolId } = useParams();
  const location = useLocation();
  const tool = tools.find((t) => t.id === toolId);
  const { addToHistory } = useApp();

  const [files, setFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [result, setResult] = useState<ToolResult | null>(null);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  const [quality, setQuality] = useState(70);
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState('');
  const [rotation, setRotation] = useState(90);
  const [outputFormat, setOutputFormat] = useState('png');
  const [watermarkText, setWatermarkText] = useState('');
  const [caseType, setCaseType] = useState('upper');
  const [sortType, setSortType] = useState('az');
  const [hashAlgo, setHashAlgo] = useState('sha256');
  const [passwordLength, setPasswordLength] = useState(16);
  const [passwordOptions, setPasswordOptions] = useState({ uppercase: true, lowercase: true, numbers: true, symbols: true });
  const [encryptionKey, setEncryptionKey] = useState('');
  const [textInput, setTextInput] = useState('');
  const [qrText, setQrText] = useState('');
  const [barcodeText, setBarcodeText] = useState('');
  const [qrImage, setQrImage] = useState('');
  const [barcodeImage, setBarcodeImage] = useState('');
  const [color1, setColor1] = useState('#6366f1');
  const [color2, setColor2] = useState('#06b6d4');
  const [gradientAngle, setGradientAngle] = useState(45);
  const [contrastC1, setContrastC1] = useState('#ffffff');
  const [contrastC2, setContrastC2] = useState('#0a0e1a');
  const [loremCount, setLoremCount] = useState(3);
  const [extractedColors, setExtractedColors] = useState<string[]>([]);
  const [splitRange, setSplitRange] = useState('1,2,3');
  const [reorderRange, setReorderRange] = useState('1,2,3');
  const [removeBgThreshold, setRemoveBgThreshold] = useState(240);
  const [findTerm, setFindTerm] = useState('');
  const [replaceTerm, setReplaceTerm] = useState('');
  const [useRegexReplace, setUseRegexReplace] = useState(false);
  const [matchCaseReplace, setMatchCaseReplace] = useState(false);
  const [regexPattern, setRegexPattern] = useState('');
  const [regexFlags, setRegexFlags] = useState('g');
  const [cropX, setCropX] = useState(10);
  const [cropY, setCropY] = useState(10);
  const [cropW, setCropW] = useState(80);
  const [cropH, setCropH] = useState(80);
  const [cropPreviewUrl, setCropPreviewUrl] = useState('');

  const [hashOutput, setHashOutput] = useState('');
  const [passwordOutput, setPasswordOutput] = useState('');
  const [uuidOutput, setUuidOutput] = useState('');
  const [encryptOutput, setEncryptOutput] = useState('');
  const [decryptOutput, setDecryptOutput] = useState('');
  const [base64Output, setBase64Output] = useState('');
  const [urlOutput, setUrlOutput] = useState('');
  const [jwtOutput, setJwtOutput] = useState<any>(null);
  const [gradientCSS, setGradientCSS] = useState('');
  const [contrastResult, setContrastResult] = useState<any>(null);
  const [wordCount, setWordCount] = useState<any>(null);

  useEffect(() => {
    if (location.state?.files) {
      setFiles(location.state.files);
    }
  }, [location.state]);

  useEffect(() => {
    let preview = '';
    if (tool?.id === 'crop-image' && files[0]) {
      preview = URL.createObjectURL(files[0]);
      setCropPreviewUrl(preview);
    } else {
      setCropPreviewUrl('');
    }

    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [tool?.id, files]);

  useEffect(() => {
    const urls = (result?.blobs || []).map((blob) => URL.createObjectURL(blob));
    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [result?.blobs]);

  const needsNoFiles = useMemo(
    () => [
      'lorem-ipsum',
      'text-to-slug',
      'word-counter',
      'json-formatter',
      'xml-formatter',
      'hash-gen',
      'password-gen',
      'uuid-gen',
      'encrypt-text',
      'decrypt-text',
      'base64-encode',
      'base64-decode',
      'url-encode',
      'url-decode',
      'jwt-decoder',
      'qr-generator',
      'barcode-generator',
      'gradient-gen',
      'contrast-checker',
      'case-converter',
      'remove-duplicates',
      'sort-lines',
      'find-replace',
      'regex-tester',
    ],
    []
  );

  const canProcess = needsNoFiles.includes(tool?.id || '') ? true : files.length > 0;

  if (!tool) return <div className="text-center py-12 text-slate-400">Ferramenta não encontrada</div>;

  const simulateProgress = async () => {
    setProgress(0);
    for (let i = 0; i <= 85; i += 10) {
      setProgress(i);
      await new Promise((r) => setTimeout(r, 80));
    }
  };

  const handleReset = () => {
    setFiles([]);
    setResult(null);
    setProgress(0);
    setStatus('');
    setExtractedColors([]);
    setHashOutput('');
    setPasswordOutput('');
    setUuidOutput('');
    setEncryptOutput('');
    setDecryptOutput('');
    setBase64Output('');
    setUrlOutput('');
    setJwtOutput(null);
    setGradientCSS('');
    setContrastResult(null);
    setWordCount(null);
    setQrImage('');
    setBarcodeImage('');
  };

  const copyToClipboard = (text: string) => navigator.clipboard.writeText(text);

  const dataUrlToBlob = async (dataUrl: string): Promise<Blob> => {
    const response = await fetch(dataUrl);
    return response.blob();
  };

  const convertDataUrlToBlob = async (dataUrl: string, mimeType: 'image/png' | 'image/webp'): Promise<Blob> => {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Falha ao converter imagem do QR Code'));
      img.src = dataUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable');

    ctx.drawImage(img, 0, 0);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => resolve(result), mimeType);
    });

    if (!blob) throw new Error('Falha ao gerar arquivo do QR Code');
    return blob;
  };

  const handleDownloadQr = async (format: 'png' | 'svg' | 'webp') => {
    if (!qrText.trim()) return;

    if (format === 'svg') {
      const svg = await generateQRCodeSVG(qrText);
      await saveTextWithDialog(svg, 'qrcode.svg', 'image/svg+xml;charset=utf-8');
      return;
    }

    if (!qrImage) return;

    if (format === 'png') {
      const blob = await dataUrlToBlob(qrImage);
      await saveBlobWithDialog(blob, 'qrcode.png');
      return;
    }

    const blob = await convertDataUrlToBlob(qrImage, 'image/webp');
    await saveBlobWithDialog(blob, 'qrcode.webp');
  };

  const handleDownloadBlob = async (blob: Blob, index: number) => {
    const ext = getMimeExtension(blob);
    await saveBlobWithDialog(blob, `output_${index + 1}.${ext}`);
  };

  const handleDownloadText = async (text: string) => {
    const name = getTextOutputName(tool.id);
    await saveTextWithDialog(text, name);
  };

  const handleProcess = async () => {
    setProcessing(true);
    setStatus('Processando...');
    setResult(null);
    await simulateProgress();

    try {
      const startTime = Date.now();
      let outputBlobs: Blob[] = [];
      let outputText = '';
      let operationGeneratedOutput = false;

      if (tool.id === 'merge-pdf') {
        if (files.length < 2) throw new Error('Selecione ao menos 2 PDFs');
        setStatus('Mesclando PDFs...');
        outputBlobs = [await mergePDFs(files)];
      } else if (tool.id === 'split-pdf') {
        if (files.length !== 1) throw new Error('Selecione 1 PDF');
        setStatus('Dividindo PDF...');
        const pages = splitRange
          .split(',')
          .map((n) => parseInt(n.trim(), 10))
          .filter((n) => !Number.isNaN(n) && n > 0);
        if (pages.length === 0) throw new Error('Informe páginas válidas para divisão');
        outputBlobs = await splitPDF(files[0], pages);
      } else if (tool.id === 'rotate-pdf') {
        if (files.length !== 1) throw new Error('Selecione 1 PDF');
        setStatus('Rotacionando PDF...');
        outputBlobs = [await rotatePDF(files[0], rotation)];
      } else if (tool.id === 'compress-pdf') {
        if (files.length !== 1) throw new Error('Selecione 1 PDF');
        setStatus('Comprimindo PDF...');
        outputBlobs = [await compressPDF(files[0])];
      } else if (tool.id === 'watermark-pdf') {
        if (files.length !== 1) throw new Error('Selecione 1 PDF');
        if (!watermarkText.trim()) throw new Error('Informe o texto da marca d\'agua');
        setStatus('Adicionando marca d\'agua...');
        outputBlobs = [await addWatermark(files[0], watermarkText)];
      } else if (tool.id === 'page-numbers') {
        if (files.length !== 1) throw new Error('Selecione 1 PDF');
        setStatus('Adicionando numeração...');
        outputBlobs = [await addPageNumbers(files[0])];
      } else if (tool.id === 'reorder-pdf') {
        if (files.length !== 1) throw new Error('Selecione 1 PDF');
        setStatus('Reordenando páginas...');
        const order = reorderRange
          .split(',')
          .map((n) => parseInt(n.trim(), 10))
          .filter((n) => !Number.isNaN(n) && n > 0);
        if (order.length === 0) throw new Error('Informe uma ordem de páginas válida');
        outputBlobs = [await reorderPDF(files[0], order)];
      } else if (tool.id === 'pdf-to-images') {
        if (files.length !== 1) throw new Error('Selecione 1 PDF');
        setStatus('Convertendo PDF em imagens...');
        outputBlobs = await pdfToImages(files[0]);
      } else if (tool.id === 'images-to-pdf') {
        if (files.length === 0) throw new Error('Selecione imagens para gerar PDF');
        setStatus('Convertendo imagens em PDF...');
        outputBlobs = [await imagesToPDF(files)];
      } else if (tool.id === 'protect-pdf') {
        if (files.length !== 1) throw new Error('Selecione 1 PDF');
        setStatus('Aplicando proteção visual...');
        outputBlobs = [await addWatermark(files[0], 'PROTECTED')];
      } else if (tool.id === 'unlock-pdf') {
        if (files.length !== 1) throw new Error('Selecione 1 PDF');
        setStatus('Regravando PDF...');
        outputBlobs = [await compressPDF(files[0])];
      } else if (tool.id === 'sign-pdf') {
        if (files.length !== 1) throw new Error('Selecione 1 PDF');
        setStatus('Aplicando assinatura visual...');
        outputBlobs = [await addWatermark(files[0], `Assinado em ${new Date().toLocaleDateString('pt-BR')}`)];
      } else if (tool.id === 'compress-image') {
        if (files.length !== 1) throw new Error('Selecione 1 imagem');
        setStatus('Comprimindo imagem...');
        outputBlobs = [await compressImage(files[0], quality / 100)];
      } else if (tool.id === 'resize-image') {
        if (files.length !== 1) throw new Error('Selecione 1 imagem');
        setStatus('Redimensionando imagem...');
        outputBlobs = [await resizeImage(files[0], width, height ? parseInt(height, 10) : undefined)];
      } else if (tool.id === 'bulk-resize') {
        if (files.length === 0) throw new Error('Selecione imagens para redimensionar');
        setStatus('Redimensionando em lote...');
        outputBlobs = await bulkResizeImages(files, width, height ? parseInt(height, 10) : undefined);
      } else if (tool.id === 'crop-image') {
        if (files.length !== 1) throw new Error('Selecione 1 imagem');
        setStatus('Recortando imagem...');
        const dim = await getImageDimensions(files[0]);
        const cropPxX = Math.max(0, Math.floor((cropX / 100) * dim.width));
        const cropPxY = Math.max(0, Math.floor((cropY / 100) * dim.height));
        const cropPxW = Math.max(1, Math.floor((cropW / 100) * dim.width));
        const cropPxH = Math.max(1, Math.floor((cropH / 100) * dim.height));
        outputBlobs = [await cropImage(files[0], cropPxX, cropPxY, cropPxW, cropPxH)];
      } else if (tool.id === 'rotate-image') {
        if (files.length !== 1) throw new Error('Selecione 1 imagem');
        setStatus('Rotacionando imagem...');
        outputBlobs = [await rotateImage(files[0], rotation)];
      } else if (tool.id === 'convert-image') {
        if (files.length !== 1) throw new Error('Selecione 1 imagem');
        setStatus('Convertendo formato da imagem...');
        outputBlobs = [await convertImageFormat(files[0], outputFormat as 'png' | 'jpg' | 'webp' | 'bmp')];
      } else if (tool.id === 'remove-bg') {
        if (files.length !== 1) throw new Error('Selecione 1 imagem');
        setStatus('Removendo fundo (modo local)...');
        outputBlobs = [await removeBackgroundSimple(files[0], removeBgThreshold)];
      } else if (tool.id === 'remove-exif') {
        if (files.length !== 1) throw new Error('Selecione 1 imagem');
        setStatus('Removendo metadados...');
        outputBlobs = [await removeEXIF(files[0])];
      } else if (tool.id === 'svg-to-png') {
        if (files.length !== 1) throw new Error('Selecione 1 arquivo SVG');
        setStatus('Convertendo SVG para PNG...');
        outputBlobs = [await svgToPng(files[0])];
      } else if (tool.id === 'color-picker') {
        if (files.length !== 1) throw new Error('Selecione 1 imagem');
        setStatus('Extraindo cores...');
        const colors = await extractColors(files[0]);
        setExtractedColors(colors);
        operationGeneratedOutput = true;
      } else if (tool.id === 'palette-gen') {
        if (files.length !== 1) throw new Error('Selecione 1 imagem');
        setStatus('Gerando paleta...');
        const colors = await extractColors(files[0], 6);
        setExtractedColors(colors);
        operationGeneratedOutput = true;
      } else if (tool.id === 'png-to-ico' || tool.id === 'favicon-gen') {
        if (files.length !== 1) throw new Error('Selecione 1 imagem');
        setStatus('Gerando favicon...');
        outputBlobs = [await generateFavicon(files[0])];
      } else if (tool.id === 'word-to-txt') {
        if (files.length !== 1) throw new Error('Selecione 1 arquivo DOCX');
        setStatus('Convertendo DOCX para TXT...');
        outputText = await wordToText(files[0]);
      } else if (tool.id === 'word-to-html') {
        if (files.length !== 1) throw new Error('Selecione 1 arquivo DOCX');
        setStatus('Convertendo DOCX para HTML...');
        outputText = await wordToHTML(files[0]);
      } else if (tool.id === 'word-to-pdf') {
        if (files.length !== 1) throw new Error('Selecione 1 arquivo DOCX');
        setStatus('Convertendo DOCX para PDF...');
        outputBlobs = [await wordToPDF(files[0])];
      } else if (tool.id === 'excel-to-csv') {
        if (files.length !== 1) throw new Error('Selecione 1 arquivo XLSX');
        setStatus('Convertendo XLSX para CSV...');
        outputText = await excelToCSV(files[0]);
      } else if (tool.id === 'excel-to-json') {
        if (files.length !== 1) throw new Error('Selecione 1 arquivo XLSX');
        setStatus('Convertendo XLSX para JSON...');
        outputText = await excelToJSON(files[0]);
      } else if (tool.id === 'csv-to-excel') {
        if (files.length !== 1) throw new Error('Selecione 1 arquivo CSV');
        setStatus('Convertendo CSV para XLSX...');
        outputBlobs = [csvToExcel(await readTextFile(files[0]))];
      } else if (tool.id === 'csv-to-json') {
        if (files.length !== 1) throw new Error('Selecione 1 arquivo CSV');
        setStatus('Convertendo CSV para JSON...');
        outputText = csvToJSON(await readTextFile(files[0]));
      } else if (tool.id === 'json-to-csv') {
        if (files.length !== 1) throw new Error('Selecione 1 arquivo JSON');
        setStatus('Convertendo JSON para CSV...');
        outputText = jsonToCSV(await readTextFile(files[0]));
      } else if (tool.id === 'json-to-excel') {
        if (files.length !== 1) throw new Error('Selecione 1 arquivo JSON');
        setStatus('Convertendo JSON para XLSX...');
        outputBlobs = [jsonToExcel(await readTextFile(files[0]))];
      } else if (tool.id === 'merge-csv') {
        if (files.length < 2) throw new Error('Selecione ao menos 2 CSVs');
        setStatus('Mesclando CSVs...');
        outputText = await mergeCSV(files);
      } else if (tool.id === 'txt-to-pdf') {
        if (files.length !== 1) throw new Error('Selecione 1 arquivo TXT');
        setStatus('Convertendo TXT para PDF...');
        outputBlobs = [textToPDF(await readTextFile(files[0]))];
      } else if (tool.id === 'html-to-pdf') {
        if (files.length !== 1) throw new Error('Selecione 1 arquivo HTML');
        setStatus('Convertendo HTML para PDF...');
        outputBlobs = [await htmlToPDF(await readTextFile(files[0]))];
      } else if (tool.id === 'md-to-html') {
        if (files.length !== 1) throw new Error('Selecione 1 arquivo Markdown');
        setStatus('Convertendo Markdown para HTML...');
        outputText = await markdownToHTML(await readTextFile(files[0]));
      } else if (tool.id === 'md-to-pdf') {
        if (files.length !== 1) throw new Error('Selecione 1 arquivo Markdown');
        setStatus('Convertendo Markdown para PDF...');
        outputBlobs = [await markdownToPDF(await readTextFile(files[0]))];
      } else if (tool.id === 'lorem-ipsum') {
        outputText = generateLoremIpsum(loremCount);
      } else if (tool.id === 'text-to-slug') {
        if (!textInput.trim()) throw new Error('Informe um texto de entrada');
        outputText = textToSlug(textInput);
      } else if (tool.id === 'word-counter') {
        if (!textInput.trim()) throw new Error('Informe um texto de entrada');
        setWordCount(countWords(textInput));
        operationGeneratedOutput = true;
      } else if (tool.id === 'json-formatter') {
        if (!textInput.trim()) throw new Error('Informe JSON para formatar');
        outputText = formatJSON(textInput);
      } else if (tool.id === 'xml-formatter') {
        if (!textInput.trim()) throw new Error('Informe XML para formatar');
        outputText = formatXML(textInput);
      } else if (tool.id === 'case-converter') {
        if (!textInput.trim()) throw new Error('Informe um texto de entrada');
        outputText = convertCase(textInput, caseType);
      } else if (tool.id === 'remove-duplicates') {
        if (!textInput.trim()) throw new Error('Informe um texto de entrada');
        outputText = removeDuplicateLines(textInput);
      } else if (tool.id === 'sort-lines') {
        if (!textInput.trim()) throw new Error('Informe um texto de entrada');
        outputText = sortLines(textInput, sortType as 'az' | 'za' | 'length' | 'reverse');
      } else if (tool.id === 'find-replace') {
        if (!textInput.trim()) throw new Error('Informe um texto de entrada');
        if (!findTerm.trim()) throw new Error('Informe o termo para buscar');
        outputText = findAndReplace(textInput, findTerm, replaceTerm, useRegexReplace, matchCaseReplace);
      } else if (tool.id === 'regex-tester') {
        if (!textInput.trim()) throw new Error('Informe um texto de entrada');
        if (!regexPattern.trim()) throw new Error('Informe um padrão regex');
        outputText = JSON.stringify(testRegex(textInput, regexPattern, regexFlags), null, 2);
      } else if (tool.id === 'hash-gen') {
        if (!textInput.trim()) throw new Error('Informe um texto de entrada');
        setHashOutput(generateHash(textInput, hashAlgo));
        operationGeneratedOutput = true;
      } else if (tool.id === 'password-gen') {
        setPasswordOutput(generatePassword(passwordLength, passwordOptions));
        operationGeneratedOutput = true;
      } else if (tool.id === 'uuid-gen') {
        setUuidOutput(generateUUID());
        operationGeneratedOutput = true;
      } else if (tool.id === 'encrypt-text') {
        if (!textInput.trim() || !encryptionKey.trim()) throw new Error('Informe texto e chave para criptografar');
        setEncryptOutput(encryptText(textInput, encryptionKey));
        operationGeneratedOutput = true;
      } else if (tool.id === 'decrypt-text') {
        if (!textInput.trim() || !encryptionKey.trim()) throw new Error('Informe texto e chave para descriptografar');
        setDecryptOutput(decryptText(textInput, encryptionKey));
        operationGeneratedOutput = true;
      } else if (tool.id === 'base64-encode') {
        if (!textInput.trim()) throw new Error('Informe um texto de entrada');
        setBase64Output(base64Encode(textInput));
        operationGeneratedOutput = true;
      } else if (tool.id === 'base64-decode') {
        if (!textInput.trim()) throw new Error('Informe um texto de entrada');
        setBase64Output(base64Decode(textInput));
        operationGeneratedOutput = true;
      } else if (tool.id === 'url-encode') {
        if (!textInput.trim()) throw new Error('Informe um texto de entrada');
        setUrlOutput(urlEncode(textInput));
        operationGeneratedOutput = true;
      } else if (tool.id === 'url-decode') {
        if (!textInput.trim()) throw new Error('Informe um texto de entrada');
        setUrlOutput(urlDecode(textInput));
        operationGeneratedOutput = true;
      } else if (tool.id === 'jwt-decoder') {
        if (!textInput.trim()) throw new Error('Informe o token JWT');
        setJwtOutput(decodeJWT(textInput));
        operationGeneratedOutput = true;
      } else if (tool.id === 'qr-generator') {
        if (!qrText.trim()) throw new Error('Informe texto ou URL para o QR Code');
        setQrImage(await generateQRCode(qrText));
        operationGeneratedOutput = true;
      } else if (tool.id === 'barcode-generator') {
        if (!barcodeText.trim()) throw new Error('Informe um valor para o código de barras');
        setBarcodeImage(await generateBarcode(barcodeText));
        operationGeneratedOutput = true;
      } else if (tool.id === 'gradient-gen') {
        setGradientCSS(generateGradient(color1, color2, gradientAngle));
        operationGeneratedOutput = true;
      } else if (tool.id === 'contrast-checker') {
        setContrastResult(checkContrast(contrastC1, contrastC2));
        operationGeneratedOutput = true;
      } else {
        throw new Error('Ferramenta ainda não implementada nesta versão.');
      }

      setProgress(100);
      const duration = Date.now() - startTime;
      const hasOutput = outputBlobs.length > 0 || !!outputText || operationGeneratedOutput;

      if (hasOutput) {
        setResult({
          success: true,
          message: 'Processado com sucesso!',
          blobs: outputBlobs,
          text: outputText || undefined,
        });
        addToHistory({
          toolId: tool.id,
          toolName: tool.name,
          inputFiles: files.map((f) => f.name),
          outputFiles: outputBlobs.map((_, i) => `output_${i + 1}`),
          status: 'success',
          duration,
        });
      } else {
        setResult({ success: false, message: 'Nada para processar com os parâmetros atuais.' });
      }
    } catch (e: any) {
      setProgress(100);
      setResult({ success: false, message: e?.message || 'Erro ao processar' });
    }

    setProcessing(false);
  };

  return (
    <div className="animate-slide-up">
      <div className="tool-page-header">
        <button onClick={() => window.history.back()} className="tool-page-back">
          <ArrowLeft size={18} />
        </button>
        <div className="tool-page-info">
          <h1 className="tool-page-title">{tool.name}</h1>
          <p className="tool-page-desc">{tool.description}</p>
        </div>
      </div>

      <div className="space-y-6">
        {!needsNoFiles.includes(tool.id) && !result && (
          <>
            <DropZone onFilesDrop={setFiles} acceptTypes={tool.acceptTypes} multiple={tool.acceptMultiple || false} />
            {files.length > 0 && <FilePreview files={files} onRemove={(i) => setFiles(files.filter((_, idx) => idx !== i))} preview />}
          </>
        )}

        <div className="controls-panel">
          {tool.id === 'compress-image' && (
            <div className="control-group">
              <label className="control-label">Qualidade: {quality}%</label>
              <input type="range" min="10" max="100" value={quality} onChange={(e) => setQuality(parseInt(e.target.value, 10))} className="control-range" />
            </div>
          )}

          {(tool.id === 'resize-image' || tool.id === 'bulk-resize') && (
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="control-label">Largura</label>
                <input type="number" value={width} onChange={(e) => setWidth(Math.max(1, parseInt(e.target.value || '1', 10)))} className="control-input" />
              </div>
              <div>
                <label className="control-label">Altura (auto)</label>
                <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="Auto" className="control-input" />
              </div>
            </div>
          )}

          {tool.id === 'remove-bg' && (
            <div className="control-group">
              <label className="control-label">Sensibilidade de remoção: {removeBgThreshold}</label>
              <input type="range" min="160" max="254" value={removeBgThreshold} onChange={(e) => setRemoveBgThreshold(parseInt(e.target.value, 10))} className="control-range" />
            </div>
          )}

          {tool.id === 'crop-image' && cropPreviewUrl && (
            <div className="space-y-4 mb-4">
              <div style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(148,163,184,0.15)' }}>
                <img src={cropPreviewUrl} alt="Preview de recorte" style={{ width: '100%', display: 'block', maxHeight: '420px', objectFit: 'contain', background: 'rgba(2,6,23,0.5)' }} />
                <div
                  style={{
                    position: 'absolute',
                    left: `${cropX}%`,
                    top: `${cropY}%`,
                    width: `${cropW}%`,
                    height: `${cropH}%`,
                    border: '2px solid #22d3ee',
                    background: 'rgba(34,211,238,0.14)',
                    boxShadow: '0 0 0 9999px rgba(2,6,23,0.45)',
                    pointerEvents: 'none',
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="control-label">X: {cropX}%</label>
                  <input type="range" min="0" max="90" value={cropX} onChange={(e) => setCropX(parseInt(e.target.value, 10))} className="control-range" />
                </div>
                <div>
                  <label className="control-label">Y: {cropY}%</label>
                  <input type="range" min="0" max="90" value={cropY} onChange={(e) => setCropY(parseInt(e.target.value, 10))} className="control-range" />
                </div>
                <div>
                  <label className="control-label">Largura: {cropW}%</label>
                  <input type="range" min="5" max="100" value={cropW} onChange={(e) => setCropW(parseInt(e.target.value, 10))} className="control-range" />
                </div>
                <div>
                  <label className="control-label">Altura: {cropH}%</label>
                  <input type="range" min="5" max="100" value={cropH} onChange={(e) => setCropH(parseInt(e.target.value, 10))} className="control-range" />
                </div>
              </div>
            </div>
          )}

          {(tool.id === 'rotate-image' || tool.id === 'rotate-pdf') && (
            <div className="control-group">
              <label className="control-label">Rotação</label>
              <div className="color-btn-group">
                {[90, 180, 270].map((deg) => (
                  <button key={deg} onClick={() => setRotation(deg)} className={`color-btn flex-1 ${rotation === deg ? 'active' : ''}`}>
                    {deg}°
                  </button>
                ))}
              </div>
            </div>
          )}

          {tool.id === 'convert-image' && (
            <div className="control-group">
              <label className="control-label">Formato de saída</label>
              <select value={outputFormat} onChange={(e) => setOutputFormat(e.target.value)} className="control-select">
                <option value="png">PNG</option>
                <option value="jpg">JPG</option>
                <option value="webp">WebP</option>
                <option value="bmp">BMP</option>
              </select>
            </div>
          )}

          {tool.id === 'watermark-pdf' && (
            <div className="control-group">
              <label className="control-label">Texto da marca d'agua</label>
              <input type="text" value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} placeholder="CONFIDENCIAL" className="control-input" />
            </div>
          )}

          {tool.id === 'split-pdf' && (
            <div className="control-group">
              <label className="control-label">Páginas para extrair (vírgula)</label>
              <input type="text" value={splitRange} onChange={(e) => setSplitRange(e.target.value)} placeholder="1,2,3" className="control-input" />
            </div>
          )}

          {tool.id === 'reorder-pdf' && (
            <div className="control-group">
              <label className="control-label">Nova ordem de páginas</label>
              <input type="text" value={reorderRange} onChange={(e) => setReorderRange(e.target.value)} placeholder="3,1,2" className="control-input" />
            </div>
          )}

          {(tool.id === 'case-converter' ||
            tool.id === 'remove-duplicates' ||
            tool.id === 'sort-lines' ||
            tool.id === 'text-to-slug' ||
            tool.id === 'word-counter' ||
            tool.id === 'json-formatter' ||
            tool.id === 'xml-formatter' ||
            tool.id === 'hash-gen' ||
            tool.id === 'encrypt-text' ||
            tool.id === 'decrypt-text' ||
            tool.id === 'base64-encode' ||
            tool.id === 'base64-decode' ||
            tool.id === 'url-encode' ||
            tool.id === 'url-decode' ||
            tool.id === 'jwt-decoder' ||
            tool.id === 'find-replace' ||
            tool.id === 'regex-tester') && (
            <div className="control-group">
              <label className="control-label">Texto de entrada</label>
              <textarea value={textInput} onChange={(e) => setTextInput(e.target.value)} rows={6} className="control-textarea" placeholder="Digite ou cole seu texto..." />
            </div>
          )}

          {tool.id === 'find-replace' && (
            <div className="space-y-3 mb-4">
              <div>
                <label className="control-label">Buscar</label>
                <input type="text" value={findTerm} onChange={(e) => setFindTerm(e.target.value)} className="control-input" />
              </div>
              <div>
                <label className="control-label">Substituir por</label>
                <input type="text" value={replaceTerm} onChange={(e) => setReplaceTerm(e.target.value)} className="control-input" />
              </div>
              <div className="control-checkbox-group">
                <label className="control-checkbox">
                  <input type="checkbox" checked={useRegexReplace} onChange={(e) => setUseRegexReplace(e.target.checked)} />
                  <span>Usar regex</span>
                </label>
                <label className="control-checkbox">
                  <input type="checkbox" checked={matchCaseReplace} onChange={(e) => setMatchCaseReplace(e.target.checked)} />
                  <span>Match case</span>
                </label>
              </div>
            </div>
          )}

          {tool.id === 'regex-tester' && (
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="control-label">Padrão regex</label>
                <input type="text" value={regexPattern} onChange={(e) => setRegexPattern(e.target.value)} className="control-input" placeholder="\\b\\w+@\\w+\\.\\w+\\b" />
              </div>
              <div>
                <label className="control-label">Flags</label>
                <input type="text" value={regexFlags} onChange={(e) => setRegexFlags(e.target.value)} className="control-input" placeholder="gi" />
              </div>
            </div>
          )}

          {tool.id === 'case-converter' && (
            <div className="control-group">
              <label className="control-label">Tipo de conversão</label>
              <select value={caseType} onChange={(e) => setCaseType(e.target.value)} className="control-select">
                <option value="upper">MAIÚSCULAS</option>
                <option value="lower">minúsculas</option>
                <option value="title">Title Case</option>
                <option value="sentence">Sentence case</option>
                <option value="camel">camelCase</option>
                <option value="snake">snake_case</option>
                <option value="kebab">kebab-case</option>
                <option value="pascal">PascalCase</option>
              </select>
            </div>
          )}

          {tool.id === 'sort-lines' && (
            <div className="control-group">
              <label className="control-label">Ordenação</label>
              <select value={sortType} onChange={(e) => setSortType(e.target.value)} className="control-select">
                <option value="az">A → Z</option>
                <option value="za">Z → A</option>
                <option value="length">Por tamanho</option>
                <option value="reverse">Inverter</option>
              </select>
            </div>
          )}

          {tool.id === 'hash-gen' && (
            <div className="control-group">
              <label className="control-label">Algoritmo</label>
              <div className="color-btn-group">
                {['md5', 'sha1', 'sha256', 'sha512'].map((a) => (
                  <button key={a} onClick={() => setHashAlgo(a)} className={`color-btn flex-1 ${hashAlgo === a ? 'active' : ''}`}>
                    {a.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tool.id === 'password-gen' && (
            <div className="space-y-4">
              <div>
                <label className="control-label">Tamanho: {passwordLength}</label>
                <input type="range" min="8" max="64" value={passwordLength} onChange={(e) => setPasswordLength(parseInt(e.target.value, 10))} className="control-range" />
              </div>
              <div className="control-checkbox-group">
                {Object.entries(passwordOptions).map(([k, v]) => (
                  <label key={k} className="control-checkbox">
                    <input type="checkbox" checked={v} onChange={(e) => setPasswordOptions({ ...passwordOptions, [k]: e.target.checked })} />
                    <span>{k}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {(tool.id === 'encrypt-text' || tool.id === 'decrypt-text') && (
            <div className="control-group">
              <label className="control-label">Chave</label>
              <input type="password" value={encryptionKey} onChange={(e) => setEncryptionKey(e.target.value)} placeholder="Sua chave secreta..." className="control-input" />
            </div>
          )}

          {tool.id === 'qr-generator' && (
            <div className="control-group">
              <label className="control-label">Texto ou URL</label>
              <input type="text" value={qrText} onChange={(e) => setQrText(e.target.value)} placeholder="https://exemplo.com" className="control-input" />
            </div>
          )}

          {tool.id === 'barcode-generator' && (
            <div className="control-group">
              <label className="control-label">Conteúdo do código de barras</label>
              <input type="text" value={barcodeText} onChange={(e) => setBarcodeText(e.target.value)} placeholder="7891234567890" className="control-input" />
            </div>
          )}

          {tool.id === 'gradient-gen' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="control-label">Cor 1</label>
                  <input type="color" value={color1} onChange={(e) => setColor1(e.target.value)} className="w-full h-10 rounded-lg cursor-pointer" />
                </div>
                <div>
                  <label className="control-label">Cor 2</label>
                  <input type="color" value={color2} onChange={(e) => setColor2(e.target.value)} className="w-full h-10 rounded-lg cursor-pointer" />
                </div>
              </div>
              <div>
                <label className="control-label">Ângulo: {gradientAngle}°</label>
                <input type="range" min="0" max="360" value={gradientAngle} onChange={(e) => setGradientAngle(parseInt(e.target.value, 10))} className="control-range" />
              </div>
            </div>
          )}

          {tool.id === 'contrast-checker' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="control-label">Cor do texto</label>
                <input type="color" value={contrastC1} onChange={(e) => setContrastC1(e.target.value)} className="w-full h-10 rounded-lg cursor-pointer" />
              </div>
              <div>
                <label className="control-label">Cor de fundo</label>
                <input type="color" value={contrastC2} onChange={(e) => setContrastC2(e.target.value)} className="w-full h-10 rounded-lg cursor-pointer" />
              </div>
            </div>
          )}

          {tool.id === 'lorem-ipsum' && (
            <div className="control-group">
              <label className="control-label">Parágrafos</label>
              <input type="number" min="1" max="50" value={loremCount} onChange={(e) => setLoremCount(parseInt(e.target.value || '1', 10))} className="control-input" />
            </div>
          )}

          <button
            onClick={handleProcess}
            disabled={processing || !canProcess}
            className="control-btn control-btn-primary w-full mt-4"
          >
            {processing ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Processando...
              </>
            ) : (
              <>
                <Play size={16} />
                Processar
              </>
            )}
          </button>
        </div>

        <ProcessingBar isProcessing={processing} progress={progress} status={status} />

        {result && (
          <ResultDisplay
            success={result.success}
            message={result.message}
            onReset={handleReset}
            onDownload={result.blobs && result.blobs.length > 0 ? () => handleDownloadBlob(result.blobs![0], 0) : undefined}
          />
        )}

        {result?.blobs && result.blobs.length > 0 && (
          <div className="output-panel">
            <div className="output-header">
              <span className="output-title">Arquivo(s) de saída</span>
            </div>

            {result.blobs.map((blob, i) => (
              <div key={i} className="p-3 bg-[rgba(15,23,42,0.6)] border border-[rgba(148,163,184,0.08)] rounded-lg mb-2 last:mb-0 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">{blob.size.toLocaleString()} bytes</span>
                  <button onClick={() => handleDownloadBlob(blob, i)} className="output-download-btn">
                    <Download size={14} />
                    Download
                  </button>
                </div>

                {previewUrls[i] && blob.type.startsWith('image/') && (
                  <img src={previewUrls[i]} alt={`Saída ${i + 1}`} style={{ width: '100%', maxHeight: '360px', objectFit: 'contain', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.12)' }} />
                )}

                {previewUrls[i] && blob.type.includes('pdf') && (
                  <iframe src={previewUrls[i]} title={`PDF saída ${i + 1}`} style={{ width: '100%', height: '340px', border: '1px solid rgba(148,163,184,0.12)', borderRadius: '8px' }} />
                )}
              </div>
            ))}
          </div>
        )}

        {result?.text && (
          <div className="output-panel">
            <div className="output-header">
              <span className="output-title">Resultado</span>
              <button onClick={() => handleDownloadText(result.text!)} className="output-download-btn">
                <Download size={14} />
                Download
              </button>
            </div>
            <pre className="output-pre">{result.text}</pre>
          </div>
        )}

        {extractedColors.length > 0 && (
          <div className="output-panel">
            <div className="output-header">
              <span className="output-title">Cores extraídas</span>
            </div>
            <div className="color-grid">
              {extractedColors.map((color, i) => (
                <div key={i} className="color-swatch" onClick={() => copyToClipboard(color)} title="Clique para copiar">
                  <div className="color-swatch-box" style={{ backgroundColor: color }} />
                  <div className="color-swatch-label">{color}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {qrImage && (
          <div className="output-panel qr-container">
            <div className="output-header">
              <span className="output-title">QR Code</span>
            </div>
            <img src={qrImage} alt="QR Code" className="qr-image" />
            <div className="control-buttons qr-actions">
              <button onClick={() => copyToClipboard(qrImage)} className="control-btn control-btn-secondary">
                Copiar imagem
              </button>
              <button onClick={() => handleDownloadQr('png')} className="control-btn control-btn-primary">
                Baixar PNG
              </button>
              <button onClick={() => handleDownloadQr('svg')} className="control-btn control-btn-primary">
                Baixar SVG
              </button>
              <button onClick={() => handleDownloadQr('webp')} className="control-btn control-btn-primary">
                Baixar WebP
              </button>
            </div>
          </div>
        )}

        {barcodeImage && (
          <div className="output-panel qr-container">
            <div className="output-header">
              <span className="output-title">Código de barras</span>
            </div>
            <img src={barcodeImage} alt="Código de barras" className="qr-image" />
            <button onClick={() => copyToClipboard(barcodeImage)} className="control-btn control-btn-primary">
              Copiar imagem
            </button>
          </div>
        )}

        {gradientCSS && (
          <div className="output-panel">
            <div className="output-header">
              <span className="output-title">Gradiente</span>
            </div>
            <div className="gradient-preview" style={{ background: gradientCSS }} />
            <pre className="output-pre text-sm">{gradientCSS}</pre>
            <button onClick={() => copyToClipboard(gradientCSS)} className="control-btn control-btn-primary mt-3 w-full">
              Copiar CSS
            </button>
          </div>
        )}

        {contrastResult?.ratio !== undefined && (
          <div className="output-panel">
            <div className="output-header">
              <span className="output-title">Contraste</span>
            </div>
            <div className="contrast-preview" style={{ backgroundColor: contrastC2, color: contrastC1 }}>
              <span className="contrast-preview-text">Aa</span>
            </div>
            <p className="text-center text-2xl font-bold text-indigo-400 mb-4">{contrastResult.ratio.toFixed(2)}:1</p>
            <div className="grid grid-cols-2 gap-3">
              <div className={`p-3 rounded-lg text-center ${contrastResult.aa ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                <p className="font-semibold text-sm">AA Normal</p>
                <p className="text-xs">{contrastResult.aa ? '✓ Passa' : '✗ Falha'}</p>
              </div>
              <div className={`p-3 rounded-lg text-center ${contrastResult.aaa ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                <p className="font-semibold text-sm">AAA Normal</p>
                <p className="text-xs">{contrastResult.aaa ? '✓ Passa' : '✗ Falha'}</p>
              </div>
            </div>
          </div>
        )}

        {hashOutput && (
          <div className="output-panel">
            <div className="output-header">
              <span className="output-title">Hash {hashAlgo.toUpperCase()}</span>
            </div>
            <div className="output-hash">
              <code className="output-hash-code">{hashOutput}</code>
              <button onClick={() => copyToClipboard(hashOutput)} className="output-copy-btn">
                <Download size={14} />
              </button>
            </div>
          </div>
        )}

        {passwordOutput && (
          <div className="output-panel">
            <div className="output-header">
              <span className="output-title">Senha gerada</span>
            </div>
            <div className="output-hash">
              <code className="output-hash-code text-lg tracking-wider text-center">{passwordOutput}</code>
              <button onClick={() => copyToClipboard(passwordOutput)} className="output-copy-btn">
                <Download size={14} />
              </button>
            </div>
          </div>
        )}

        {uuidOutput && (
          <div className="output-panel">
            <div className="output-header">
              <span className="output-title">UUID v4</span>
            </div>
            <div className="output-hash">
              <code className="output-hash-code">{uuidOutput}</code>
              <button onClick={() => copyToClipboard(uuidOutput)} className="output-copy-btn">
                <Download size={14} />
              </button>
            </div>
          </div>
        )}

        {(encryptOutput || decryptOutput) && (
          <div className="output-panel">
            <div className="output-header">
              <span className="output-title">{tool.id === 'encrypt-text' ? 'Criptografado' : 'Descriptografado'}</span>
            </div>
            <div className="output-hash">
              <code className="output-hash-code">{encryptOutput || decryptOutput}</code>
              <button onClick={() => copyToClipboard(encryptOutput || decryptOutput)} className="output-copy-btn">
                <Download size={14} />
              </button>
            </div>
          </div>
        )}

        {base64Output && (
          <div className="output-panel">
            <div className="output-header">
              <span className="output-title">Base64</span>
            </div>
            <div className="output-hash">
              <code className="output-hash-code">{base64Output}</code>
              <button onClick={() => copyToClipboard(base64Output)} className="output-copy-btn">
                <Download size={14} />
              </button>
            </div>
          </div>
        )}

        {urlOutput && (
          <div className="output-panel">
            <div className="output-header">
              <span className="output-title">URL {tool.id.includes('encode') ? 'Encoded' : 'Decoded'}</span>
            </div>
            <div className="output-hash">
              <code className="output-hash-code">{urlOutput}</code>
              <button onClick={() => copyToClipboard(urlOutput)} className="output-copy-btn">
                <Download size={14} />
              </button>
            </div>
          </div>
        )}

        {jwtOutput?.valid && (
          <div className="output-panel">
            <div className="output-header">
              <span className="output-title">JWT Decodificado</span>
            </div>
            <div className="jwt-section">
              <div className="jwt-label">Header</div>
              <pre className="output-pre text-xs">{JSON.stringify(jwtOutput.header, null, 2)}</pre>
            </div>
            <div className="jwt-section">
              <div className="jwt-label">Payload</div>
              <pre className="output-pre text-xs">{JSON.stringify(jwtOutput.payload, null, 2)}</pre>
            </div>
          </div>
        )}

        {wordCount && (
          <div className="output-panel">
            <div className="output-header">
              <span className="output-title">Contagem</span>
            </div>
            <div className="stats-grid">
              {[
                ['Palavras', wordCount.words],
                ['Caracteres', wordCount.chars],
                ['Sem espaços', wordCount.charsNoSpaces],
                ['Linhas', wordCount.lines],
                ['Parágrafos', wordCount.paragraphs],
                ['Sentenças', wordCount.sentences],
              ].map(([label, value]) => (
                <div key={label as string} className="stat-card">
                  <div className="stat-value">{value}</div>
                  <div className="stat-label">{label}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
