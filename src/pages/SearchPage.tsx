import { useSearchParams } from 'react-router-dom';
import { ToolCardGrid } from '../components/ToolCard';
import { tools } from '../data/tools';
import { Search } from 'lucide-react';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const filteredTools = tools.filter(tool =>
    tool.name.toLowerCase().includes(query.toLowerCase()) ||
    tool.description.toLowerCase().includes(query.toLowerCase()) ||
    tool.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="animate-slide-up">
      <div className="mb-6">
        <h1 className="text-xl font-bold flex items-center gap-3">
          <Search size={20} className="text-indigo-400" />
          Resultados para "{query}"
        </h1>
        <p className="text-sm text-slate-400 mt-1">{filteredTools.length} ferramentas encontradas</p>
      </div>
      {filteredTools.length > 0 ? (
        <ToolCardGrid tools={filteredTools} />
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon"><Search size={28} /></div>
          <p className="empty-state-title">Nenhum resultado</p>
          <p className="empty-state-desc">Tente buscar por outro termo</p>
        </div>
      )}
    </div>
  );
}
