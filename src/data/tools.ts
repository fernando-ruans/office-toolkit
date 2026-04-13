import { Tool } from '../types';

export const tools: Tool[] = [
  // PDF Tools
  { id: 'merge-pdf', name: 'Merge PDF', description: 'Junte múltiplos PDFs em um único arquivo', icon: 'files', category: 'pdf', hasPreview: true, acceptMultiple: true, acceptTypes: ['.pdf'] },
  { id: 'split-pdf', name: 'Split PDF', description: 'Divida um PDF em vários arquivos', icon: 'scissors', category: 'pdf', hasPreview: true, acceptMultiple: false, acceptTypes: ['.pdf'] },
  { id: 'compress-pdf', name: 'Compress PDF', description: 'Reduza o tamanho do seu PDF', icon: 'minimize', category: 'pdf', hasPreview: false, acceptMultiple: false, acceptTypes: ['.pdf'] },
  { id: 'rotate-pdf', name: 'Rotate PDF', description: 'Rotacione páginas do PDF', icon: 'rotate-cw', category: 'pdf', hasPreview: true, acceptMultiple: false, acceptTypes: ['.pdf'] },
  { id: 'reorder-pdf', name: 'Reorder PDF', description: 'Reorganize as páginas do PDF', icon: 'move', category: 'pdf', hasPreview: true, acceptMultiple: false, acceptTypes: ['.pdf'] },
  { id: 'pdf-to-images', name: 'PDF → Images', description: 'Converta PDF para imagens PNG/JPG', icon: 'image', category: 'pdf', hasPreview: true, acceptMultiple: false, acceptTypes: ['.pdf'] },
  { id: 'images-to-pdf', name: 'Images → PDF', description: 'Converta imagens para PDF', icon: 'file-image', category: 'pdf', hasPreview: false, acceptMultiple: true, acceptTypes: ['.png', '.jpg', '.jpeg', '.webp', '.bmp'] },
  { id: 'watermark-pdf', name: 'Add Watermark', description: 'Adicione marca d\'água ao PDF', icon: 'droplets', category: 'pdf', hasPreview: false, acceptMultiple: false, acceptTypes: ['.pdf'] },
  { id: 'page-numbers', name: 'Page Numbers', description: 'Adicione numeração de páginas', icon: 'hash', category: 'pdf', hasPreview: false, acceptMultiple: false, acceptTypes: ['.pdf'] },
  { id: 'protect-pdf', name: 'Protect PDF', description: 'Proteja PDF com senha', icon: 'lock', category: 'pdf', hasPreview: false, acceptMultiple: false, acceptTypes: ['.pdf'] },
  { id: 'unlock-pdf', name: 'Unlock PDF', description: 'Remova senha do PDF', icon: 'unlock', category: 'pdf', hasPreview: false, acceptMultiple: false, acceptTypes: ['.pdf'] },
  { id: 'sign-pdf', name: 'Sign PDF', description: 'Assine digitalmente o PDF', icon: 'pen-tool', category: 'pdf', hasPreview: false, acceptMultiple: false, acceptTypes: ['.pdf'] },
  
  // Image Tools
  { id: 'compress-image', name: 'Compress Image', description: 'Reduza o tamanho da imagem', icon: 'minimize-2', category: 'image', hasPreview: true, acceptMultiple: false, acceptTypes: ['.png', '.jpg', '.jpeg', '.webp'] },
  { id: 'resize-image', name: 'Resize Image', description: 'Redimensione imagens', icon: 'scaling', category: 'image', hasPreview: true, acceptMultiple: false, acceptTypes: ['.png', '.jpg', '.jpeg', '.webp'] },
  { id: 'crop-image', name: 'Crop Image', description: 'Corte imagens', icon: 'crop', category: 'image', hasPreview: true, acceptMultiple: false, acceptTypes: ['.png', '.jpg', '.jpeg', '.webp'] },
  { id: 'rotate-image', name: 'Rotate/Flip', description: 'Rotacione ou espelhe imagens', icon: 'rotate-ccw', category: 'image', hasPreview: true, acceptMultiple: false, acceptTypes: ['.png', '.jpg', '.jpeg', '.webp'] },
  { id: 'convert-image', name: 'Convert Image', description: 'Converta entre formatos (JPG, PNG, WebP, BMP)', icon: 'repeat', category: 'image', hasPreview: true, acceptMultiple: false, acceptTypes: ['.png', '.jpg', '.jpeg', '.webp', '.bmp', '.gif'] },
  { id: 'remove-bg', name: 'Remove Background', description: 'Remova o fundo da imagem', icon: 'eraser', category: 'image', hasPreview: true, acceptMultiple: false, acceptTypes: ['.png', '.jpg', '.jpeg'] },
  { id: 'png-to-ico', name: 'PNG → ICO', description: 'Crie ícones a partir de PNG', icon: 'box', category: 'image', hasPreview: false, acceptMultiple: false, acceptTypes: ['.png'] },
  { id: 'svg-to-png', name: 'SVG → PNG', description: 'Converta SVG para PNG', icon: 'file-output', category: 'image', hasPreview: false, acceptMultiple: false, acceptTypes: ['.svg'] },
  { id: 'remove-exif', name: 'Remove EXIF', description: 'Remova metadados de imagens', icon: 'eye-off', category: 'image', hasPreview: false, acceptMultiple: false, acceptTypes: ['.png', '.jpg', '.jpeg'] },
  { id: 'bulk-resize', name: 'Bulk Resize', description: 'Redimensione várias imagens', icon: 'layers', category: 'image', hasPreview: false, acceptMultiple: true, acceptTypes: ['.png', '.jpg', '.jpeg', '.webp'] },
  
  // Document Tools
  { id: 'word-to-pdf', name: 'Word → PDF', description: 'Converta DOCX para PDF', icon: 'file-text', category: 'document', hasPreview: false, acceptMultiple: false, acceptTypes: ['.docx'] },
  { id: 'word-to-txt', name: 'Word → TXT', description: 'Extraia texto de DOCX', icon: 'file-type', category: 'document', hasPreview: false, acceptMultiple: false, acceptTypes: ['.docx'] },
  { id: 'word-to-html', name: 'Word → HTML', description: 'Converta DOCX para HTML', icon: 'code', category: 'document', hasPreview: false, acceptMultiple: false, acceptTypes: ['.docx'] },
  { id: 'excel-to-csv', name: 'Excel → CSV', description: 'Converta XLSX para CSV', icon: 'table', category: 'document', hasPreview: false, acceptMultiple: false, acceptTypes: ['.xlsx'] },
  { id: 'excel-to-json', name: 'Excel → JSON', description: 'Converta XLSX para JSON', icon: 'braces', category: 'document', hasPreview: false, acceptMultiple: false, acceptTypes: ['.xlsx'] },
  { id: 'csv-to-excel', name: 'CSV → Excel', description: 'Converta CSV para XLSX', icon: 'file-spreadsheet', category: 'document', hasPreview: false, acceptMultiple: false, acceptTypes: ['.csv'] },
  { id: 'csv-to-json', name: 'CSV → JSON', description: 'Converta CSV para JSON', icon: 'braces', category: 'document', hasPreview: false, acceptMultiple: false, acceptTypes: ['.csv'] },
  { id: 'json-to-csv', name: 'JSON → CSV', description: 'Converta JSON para CSV', icon: 'table', category: 'document', hasPreview: false, acceptMultiple: false, acceptTypes: ['.json'] },
  { id: 'json-to-excel', name: 'JSON → Excel', description: 'Converta JSON para XLSX', icon: 'file-spreadsheet', category: 'document', hasPreview: false, acceptMultiple: false, acceptTypes: ['.json'] },
  { id: 'merge-csv', name: 'Merge CSV', description: 'Junte múltiplos CSVs', icon: 'combine', category: 'document', hasPreview: false, acceptMultiple: true, acceptTypes: ['.csv'] },
  { id: 'txt-to-pdf', name: 'TXT → PDF', description: 'Converta texto para PDF', icon: 'file-output', category: 'document', hasPreview: false, acceptMultiple: false, acceptTypes: ['.txt'] },
  { id: 'html-to-pdf', name: 'HTML → PDF', description: 'Converta HTML para PDF', icon: 'file-code', category: 'document', hasPreview: false, acceptMultiple: false, acceptTypes: ['.html'] },
  { id: 'md-to-html', name: 'Markdown → HTML', description: 'Converta Markdown para HTML', icon: 'markdown', category: 'document', hasPreview: false, acceptMultiple: false, acceptTypes: ['.md'] },
  { id: 'md-to-pdf', name: 'Markdown → PDF', description: 'Converta Markdown para PDF', icon: 'file-output', category: 'document', hasPreview: false, acceptMultiple: false, acceptTypes: ['.md'] },
  
  // Text Tools
  { id: 'case-converter', name: 'Case Converter', description: 'Converta entre maiúsculas, minúsculas, etc', icon: 'type', category: 'text', hasPreview: false, acceptMultiple: false, acceptTypes: ['.txt'] },
  { id: 'remove-duplicates', name: 'Remove Duplicates', description: 'Remova linhas duplicadas', icon: 'copy-check', category: 'text', hasPreview: false, acceptMultiple: false, acceptTypes: ['.txt'] },
  { id: 'sort-lines', name: 'Sort Lines', description: 'Ordene linhas A-Z, Z-A', icon: 'arrow-down-up', category: 'text', hasPreview: false, acceptMultiple: false, acceptTypes: ['.txt'] },
  { id: 'find-replace', name: 'Find & Replace', description: 'Busque e substitua texto', icon: 'search', category: 'text', hasPreview: false, acceptMultiple: false, acceptTypes: ['.txt'] },
  { id: 'lorem-ipsum', name: 'Lorem Ipsum Gen', description: 'Gere texto placeholder', icon: 'align-left', category: 'text', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  { id: 'text-to-slug', name: 'Text to Slug', description: 'Converta texto para URL slug', icon: 'link', category: 'text', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  { id: 'json-formatter', name: 'JSON Formatter', description: 'Formate/beautify JSON', icon: 'braces', category: 'text', hasPreview: false, acceptMultiple: false, acceptTypes: ['.json'] },
  { id: 'xml-formatter', name: 'XML Formatter', description: 'Formate/beautify XML', icon: 'code-2', category: 'text', hasPreview: false, acceptMultiple: false, acceptTypes: ['.xml'] },
  { id: 'regex-tester', name: 'Regex Tester', description: 'Teste expressões regulares', icon: 'scan', category: 'text', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  { id: 'word-counter', name: 'Word Counter', description: 'Conte palavras, caracteres, linhas', icon: 'count', category: 'text', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  
  // Security Tools
  { id: 'hash-gen', name: 'Hash Generator', description: 'Gere hashes (MD5, SHA1, SHA256, SHA512)', icon: 'fingerprint', category: 'security', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  { id: 'password-gen', name: 'Password Generator', description: 'Gere senhas seguras', icon: 'key', category: 'security', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  { id: 'uuid-gen', name: 'UUID Generator', description: 'Gera UUIDs v4', icon: 'hash', category: 'security', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  { id: 'encrypt-text', name: 'Encrypt Text', description: 'Criptografe texto com AES', icon: 'lock', category: 'security', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  { id: 'decrypt-text', name: 'Decrypt Text', description: 'Descriptografe texto AES', icon: 'unlock', category: 'security', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  { id: 'base64-encode', name: 'Base64 Encode', description: 'Codifique para Base64', icon: 'encode', category: 'security', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  { id: 'base64-decode', name: 'Base64 Decode', description: 'Decodifique Base64', icon: 'decode', category: 'security', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  { id: 'url-encode', name: 'URL Encode', description: 'Codifique para URL', icon: 'link', category: 'security', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  { id: 'url-decode', name: 'URL Decode', description: 'Decodifique URL', icon: 'link-2', category: 'security', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  { id: 'jwt-decoder', name: 'JWT Decoder', description: 'Decodifique tokens JWT', icon: 'card-key', category: 'security', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  
  // Design Tools
  { id: 'qr-generator', name: 'QR Code Generator', description: 'Gere códigos QR', icon: 'qr-code', category: 'design', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  { id: 'barcode-generator', name: 'Barcode Generator', description: 'Gere códigos de barra', icon: 'scan-barcode', category: 'design', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  { id: 'color-picker', name: 'Color Picker', description: 'Extraia cores de imagens', icon: 'pipette', category: 'design', hasPreview: true, acceptMultiple: false, acceptTypes: ['.png', '.jpg', '.jpeg'] },
  { id: 'palette-gen', name: 'Palette Generator', description: 'Gere paleta de cores de imagem', icon: 'palette', category: 'design', hasPreview: true, acceptMultiple: false, acceptTypes: ['.png', '.jpg', '.jpeg'] },
  { id: 'gradient-gen', name: 'Gradient Generator', description: 'Gere gradientes CSS', icon: 'gradient', category: 'design', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  { id: 'contrast-checker', name: 'Contrast Checker', description: 'Verifique acessibilidade WCAG', icon: 'accessibility', category: 'design', hasPreview: false, acceptMultiple: false, acceptTypes: [] },
  { id: 'favicon-gen', name: 'Favicon Generator', description: 'Crie favicons', icon: 'image', category: 'design', hasPreview: false, acceptMultiple: false, acceptTypes: ['.png', '.jpg', '.svg'] },
];

export const categories = [
  { id: 'all' as const, name: 'Todas', icon: 'grid', color: '#6366f1' },
  { id: 'pdf' as const, name: 'PDF', icon: 'file-text', color: '#ef4444' },
  { id: 'image' as const, name: 'Imagens', icon: 'image', color: '#10b981' },
  { id: 'document' as const, name: 'Documentos', icon: 'file-spreadsheet', color: '#0ea5e9' },
  { id: 'text' as const, name: 'Texto', icon: 'type', color: '#f59e0b' },
  { id: 'security' as const, name: 'Segurança', icon: 'shield', color: '#8b5cf6' },
  { id: 'design' as const, name: 'Design', icon: 'palette', color: '#ec4899' },
];
