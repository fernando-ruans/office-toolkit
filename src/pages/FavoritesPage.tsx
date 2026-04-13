import { ToolCardGrid } from '../components/ToolCard';
import { tools } from '../data/tools';
import { useApp } from '../store/AppContext';
import { Star } from 'lucide-react';

export default function FavoritesPage() {
  const { profile } = useApp();
  const favoriteTools = profile.favoriteTools.map(id => tools.find(t => t.id === id)!).filter(Boolean);

  return (
    <div className="animate-slide-up">
      <div className="mb-6">
        <h1 className="text-xl font-bold flex items-center gap-3">
          <Star size={20} className="text-amber-400" />
          Favoritos
          <span className="text-sm font-normal text-slate-400">({favoriteTools.length})</span>
        </h1>
      </div>
      {favoriteTools.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Star size={28} /></div>
          <p className="empty-state-title">Nenhum favorito ainda</p>
          <p className="empty-state-desc">Clique na ⭐ das ferramentas para adicionar</p>
        </div>
      ) : (
        <ToolCardGrid tools={favoriteTools} />
      )}
    </div>
  );
}
