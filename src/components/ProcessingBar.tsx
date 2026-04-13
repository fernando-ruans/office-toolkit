import { Loader2, CheckCircle, XCircle, Download } from 'lucide-react';

interface ProcessingBarProps {
  isProcessing: boolean;
  progress: number;
  status: string;
}

export default function ProcessingBar({ isProcessing, progress, status }: ProcessingBarProps) {
  if (!isProcessing) return null;

  return (
    <div className="progress-card">
      <div className="progress-header">
        <div className="flex items-center gap-2">
          <div className="progress-spinner" />
          <span className="progress-text">{status}</span>
        </div>
        <span className="progress-percent">{Math.round(progress)}%</span>
      </div>
      <div className="progress-bar-bg">
        <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

interface ResultDisplayProps {
  success: boolean;
  message: string;
  onReset: () => void;
  onDownload?: () => void;
}

export function ResultDisplay({ success, message, onReset, onDownload }: ResultDisplayProps) {
  return (
    <div className="result-card">
      <div className={`result-icon ${success ? 'success' : 'error'}`}>
        {success ? <CheckCircle size={24} /> : <XCircle size={24} />}
      </div>
      <div className={`result-message ${success ? 'success' : 'error'}`}>{message}</div>
      <div className="result-actions">
        <button onClick={onReset} className="control-btn control-btn-secondary">
          Nova operação
        </button>
        {onDownload && success && (
          <button onClick={onDownload} className="control-btn control-btn-primary">
            <Download size={16} />
            Download
          </button>
        )}
      </div>
    </div>
  );
}
