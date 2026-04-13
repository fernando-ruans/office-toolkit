import { useState, useCallback, DragEvent, useEffect } from 'react';
import { Upload, X, Eye, Download } from 'lucide-react';
import { saveBlobWithDialog } from '../utils/downloadUtils';

interface DropZoneProps {
  onFilesDrop: (files: File[]) => void;
  acceptTypes?: string[];
  multiple?: boolean;
  maxSize?: number;
  children?: React.ReactNode;
  hero?: boolean;
}

export default function DropZone({ onFilesDrop, acceptTypes = [], multiple = true, maxSize, children, hero = false }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragCounter, setDragCounter] = useState(0);

  const filterAcceptedFiles = useCallback((files: File[]) => {
    return files.filter((file) => {
      if (maxSize && file.size > maxSize) return false;
      if (acceptTypes.length === 0) return true;

      return acceptTypes.some((type) => {
        if (type.startsWith('.')) {
          return file.name.toLowerCase().endsWith(type.toLowerCase());
        }

        if (type.endsWith('/*')) {
          return file.type.startsWith(type.replace('*', ''));
        }

        return file.type === type;
      });
    });
  }, [acceptTypes, maxSize]);

  const handleIncomingFiles = useCallback((incomingFiles: File[]) => {
    if (incomingFiles.length === 0) return;

    const filtered = filterAcceptedFiles(incomingFiles);
    if (filtered.length === 0) return;

    if (!multiple && filtered.length > 1) {
      onFilesDrop([filtered[0]]);
      return;
    }

    onFilesDrop(filtered);
  }, [filterAcceptedFiles, multiple, onFilesDrop]);

  const handleDragEnter = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter(prev => prev + 1);
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter(prev => {
      const newCount = prev - 1;
      if (newCount === 0) setIsDragging(false);
      return newCount;
    });
  }, []);

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    setDragCounter(0);

    const files = Array.from(e.dataTransfer.files);
    handleIncomingFiles(files);
  }, [handleIncomingFiles]);

  if (hero) {
    return (
      <div
        className={`dropzone-hero ${isDragging ? 'active' : ''}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <p className="text-sm text-slate-400">
          🚀 <span className="text-indigo-400">Drop de arquivo aqui</span> — detecta e abre a ferramenta automaticamente
        </p>
        <input
          type="file"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={(e) => {
            const files = Array.from(e.target.files || []);
            handleIncomingFiles(files);
            e.target.value = '';
          }}
          accept={acceptTypes.join(',')}
          multiple={multiple}
        />
      </div>
    );
  }

  return (
    <div
      className={`dropzone-hero ${isDragging ? 'active' : ''}`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <Upload size={32} className="mx-auto mb-3 text-indigo-400" />
      <p className="text-sm text-slate-300 mb-1">
        Arraste arquivos aqui ou <span className="text-indigo-400">clique para selecionar</span>
      </p>
      <p className="text-xs text-slate-500">
        {acceptTypes.length > 0 ? `Formatos: ${acceptTypes.join(', ')}` : 'Todos os formatos aceitos'}
        {maxSize && ` • Máx: ${(maxSize / 1024 / 1024).toFixed(0)}MB`}
      </p>
      <input
        type="file"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          handleIncomingFiles(files);
          e.target.value = '';
        }}
        accept={acceptTypes.join(',')}
        multiple={multiple}
      />
    </div>
  );
}

interface FilePreviewProps {
  files: File[];
  onRemove?: (index: number) => void;
  preview?: boolean;
}

export function FilePreview({ files, onRemove, preview = false }: FilePreviewProps) {
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewText, setPreviewText] = useState('');

  useEffect(() => {
    let canceled = false;
    let objectUrl = '';

    const preparePreview = async () => {
      if (!previewFile) {
        setPreviewUrl('');
        setPreviewText('');
        return;
      }

      if (previewFile.type.startsWith('image/') || previewFile.type.includes('pdf')) {
        objectUrl = URL.createObjectURL(previewFile);
        if (!canceled) setPreviewUrl(objectUrl);
        return;
      }

      if (
        previewFile.type.includes('text') ||
        previewFile.name.endsWith('.json') ||
        previewFile.name.endsWith('.csv') ||
        previewFile.name.endsWith('.md') ||
        previewFile.name.endsWith('.xml') ||
        previewFile.name.endsWith('.html')
      ) {
        const text = await previewFile.text();
        if (!canceled) setPreviewText(text.slice(0, 15000));
      }
    };

    preparePreview();

    return () => {
      canceled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [previewFile]);

  const isPreviewable = (file: File) => (
    file.type.startsWith('image/') ||
    file.type.includes('pdf') ||
    file.type.includes('text') ||
    file.name.endsWith('.json') ||
    file.name.endsWith('.csv') ||
    file.name.endsWith('.md') ||
    file.name.endsWith('.xml') ||
    file.name.endsWith('.html')
  );

  const getFileIcon = (file: File) => {
    if (file.type.includes('pdf')) return '📄';
    if (file.type.includes('image')) return '🖼️';
    if (file.type.includes('word') || file.name.endsWith('.docx')) return '📝';
    if (file.type.includes('excel') || file.type.includes('spreadsheet') || file.name.endsWith('.xlsx')) return '📊';
    if (file.type.includes('text') || file.name.endsWith('.txt')) return '📃';
    if (file.type.includes('csv')) return '📋';
    if (file.type.includes('json')) return '{}';
    return '📁';
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  return (
    <div className="file-list">
      {files.map((file, index) => (
        <div key={index} className="file-item">
          <span className="text-xl">{getFileIcon(file)}</span>
          {preview && file.type.includes('image') && (
            <img
              src={URL.createObjectURL(file)}
              alt={file.name}
              className="file-item-preview"
            />
          )}
          <div className="file-item-info">
            <div className="file-item-name">{file.name}</div>
            <div className="file-item-size">{formatSize(file.size)}</div>
          </div>
          {isPreviewable(file) && (
            <button onClick={() => setPreviewFile(file)} className="file-item-remove" title="Visualizar">
              <Eye size={14} />
            </button>
          )}
          <button onClick={() => saveBlobWithDialog(file, file.name)} className="file-item-remove" title="Download original">
            <Download size={14} />
          </button>
          {onRemove && (
            <button onClick={() => onRemove(index)} className="file-item-remove">
              <X size={14} />
            </button>
          )}
        </div>
      ))}

      {previewFile && (
        <div className="modal-overlay" onClick={() => setPreviewFile(null)}>
          <div className="modal" style={{ maxWidth: '960px', width: '92vw', maxHeight: '88vh', overflow: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div className="output-header">
              <span className="output-title">Visualizador: {previewFile.name}</span>
              <button onClick={() => setPreviewFile(null)} className="file-item-remove">
                <X size={14} />
              </button>
            </div>

            {previewFile.type.startsWith('image/') && previewUrl && (
              <img src={previewUrl} alt={previewFile.name} style={{ width: '100%', borderRadius: '10px', border: '1px solid rgba(148,163,184,0.12)' }} />
            )}

            {previewFile.type.includes('pdf') && previewUrl && (
              <iframe src={previewUrl} title={previewFile.name} style={{ width: '100%', height: '68vh', border: '1px solid rgba(148,163,184,0.12)', borderRadius: '10px' }} />
            )}

            {!previewFile.type.startsWith('image/') && !previewFile.type.includes('pdf') && (
              <pre className="output-pre">{previewText || 'Sem visualizacao para este formato.'}</pre>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
