import { useApp } from '../store/AppContext';
import { Clock, Trash2, Download, CheckCircle, XCircle } from 'lucide-react';

export default function HistoryPage() {
  const { history, clearHistory } = useApp();

  const formatTime = (ts: number) => {
    const diff = Date.now() - ts;
    const m = Math.floor(diff / 60000);
    const h = Math.floor(diff / 3600000);
    const d = Math.floor(diff / 86400000);
    if (m < 1) return 'Agora mesmo';
    if (m < 60) return `${m}min atrás`;
    if (h < 24) return `${h}h atrás`;
    if (d < 7) return `${d}d atrás`;
    return new Date(ts).toLocaleDateString('pt-BR');
  };

  return (
    <div className="animate-slide-up">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Clock size={20} className="text-indigo-400" />
          <h1 className="text-xl font-bold">Histórico</h1>
        </div>
        {history.length > 0 && (
          <button onClick={clearHistory} className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
            <Trash2 size={14} />Limpar
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Clock size={28} /></div>
          <p className="empty-state-title">Nenhuma tarefa executada</p>
          <p className="empty-state-desc">Seu histórico aparecerá aqui</p>
        </div>
      ) : (
        <div className="space-y-2">
          {history.map(task => (
            <div key={task.id} className="history-item">
              <div className={`history-status ${task.status}`} />
              <div className="history-info">
                <div className="history-name">{task.toolName}</div>
                <div className="history-meta">
                  {task.inputFiles.length} arquivo(s) • {(task.duration / 1000).toFixed(1)}s • {formatTime(task.timestamp)}
                </div>
              </div>
              {task.status === 'success' && (
                <button className="history-download">
                  <Download size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
