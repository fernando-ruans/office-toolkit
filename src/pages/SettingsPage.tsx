import { useState } from 'react';
import { useApp } from '../store/AppContext';
import { Moon, Sun, Trash2, Download, Upload, Settings } from 'lucide-react';
import { Theme } from '../types';

export default function SettingsPage() {
  const { theme, setTheme, clearHistory, profile } = useApp();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleExport = () => {
    const data = { profile, history: JSON.parse(localStorage.getItem('ot-history') || '[]'), exportDate: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'office-toolkit-backup.json';
    a.click();
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const data = JSON.parse(await file.text());
      if (data.profile) localStorage.setItem('ot-profile', JSON.stringify(data.profile));
      if (data.history) localStorage.setItem('ot-history', JSON.stringify(data.history));
      window.location.reload();
    };
    input.click();
  };

  return (
    <div className="animate-slide-up max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Settings size={20} className="text-indigo-400" />
        <h1 className="text-xl font-bold">Configurações</h1>
      </div>

      <div className="settings-card">
        <h2 className="settings-card-title">Aparência</h2>
        <div className="theme-options">
          <button onClick={() => setTheme('dark')} className={`theme-option ${theme === 'dark' ? 'active' : ''}`}>
            <Moon size={20} />
            Escuro
          </button>
          <button onClick={() => setTheme('light')} className={`theme-option ${theme === 'light' ? 'active' : ''}`}>
            <Sun size={20} />
            Claro
          </button>
        </div>
      </div>

      <div className="settings-card">
        <h2 className="settings-card-title">Dados</h2>
        <div className="settings-action" onClick={handleExport}>
          <div className="flex items-center gap-3">
            <Download size={18} className="text-indigo-400" />
            <span className="text-sm font-medium">Exportar dados (backup)</span>
          </div>
        </div>
        <div className="settings-action" onClick={handleImport}>
          <div className="flex items-center gap-3">
            <Upload size={18} className="text-cyan-400" />
            <span className="text-sm font-medium">Importar dados</span>
          </div>
        </div>
        <div className="settings-action danger" onClick={() => setShowConfirm(true)}>
          <div className="flex items-center gap-3">
            <Trash2 size={18} />
            <span className="text-sm font-medium">Limpar histórico</span>
          </div>
        </div>
      </div>

      <div className="settings-card">
        <h2 className="settings-card-title">Sobre</h2>
        <div className="text-sm text-slate-400 space-y-1">
          <p><strong className="text-slate-200">Office Toolkit</strong> v1.0.0</p>
          <p>Toolkit completo com 50+ ferramentas para manipulação de documentos.</p>
          <p>100% offline • Sem login • Sem tracking</p>
        </div>
      </div>

      {showConfirm && (
        <div className="modal-overlay" onClick={() => setShowConfirm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-title">Limpar histórico?</h3>
            <p className="modal-desc">Essa ação não pode ser desfeita.</p>
            <div className="modal-actions">
              <button onClick={() => setShowConfirm(false)} className="modal-btn modal-btn-cancel">Cancelar</button>
              <button onClick={() => { clearHistory(); setShowConfirm(false); }} className="modal-btn modal-btn-danger">Confirmar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
