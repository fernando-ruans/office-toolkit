import { useState } from 'react';
import { Search, TrendingUp, Clock, Star, LayoutGrid, FileText, Image as ImageIcon, FileSpreadsheet, Type, Shield, Palette } from 'lucide-react';
import { ToolCardGrid } from '../components/ToolCard';
import { tools, categories } from '../data/tools';
import { useApp } from '../store/AppContext';
import { useNavigate } from 'react-router-dom';
import DropZone from '../components/DropZone';

const categoryIcons: Record<string, React.ReactNode> = {
  'pdf': <FileText size={20} />,
  'image': <ImageIcon size={20} />,
  'document': <FileSpreadsheet size={20} />,
  'text': <Type size={20} />,
  'security': <Shield size={20} />,
  'design': <Palette size={20} />,
};

const categoryIcons2: Record<string, string> = {
  'pdf': '📄',
  'image': '🖼️',
  'document': '📊',
  'text': '🔤',
  'security': '🛡️',
  'design': '🎨',
};

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const { history, profile } = useApp();
  const navigate = useNavigate();

  const filteredTools = tools.filter(tool =>
    !searchQuery ||
    tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tool.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const recentTools = history.slice(0, 6).map(h => tools.find(t => t.id === h.toolId)!).filter(Boolean);
  const favoriteTools = profile.favoriteTools.map(id => tools.find(t => t.id === id)!).filter(Boolean);
  const showSearch = searchQuery.length > 0;

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <div className="hero">
        <h1 className="hero-title">Office Toolkit</h1>
        <p className="hero-subtitle">
          {tools.length} ferramentas para PDF, imagens, documentos, texto, segurança e design — 100% offline
        </p>
        <div className="hero-search">
          <Search className="hero-search-icon" />
          <input
            type="text"
            placeholder="Buscar ferramentas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="hero-search-input"
            autoFocus
          />
        </div>
      </div>

      {/* Drop Zone */}
      <DropZone
        hero
        onFilesDrop={(files) => {
          if (files.length > 0) {
            const ext = files[0].name.split('.').pop()?.toLowerCase();
            const matchingTool = tools.find(t => t.acceptTypes.some(type => type.toLowerCase().includes(ext || '')));
            if (matchingTool) navigate(`/tool/${matchingTool.id}`, { state: { files } });
          }
        }}
        multiple={false}
      />

      {!showSearch && (
        <>
          {/* Categories */}
          <div className="section">
            <div className="section-header">
              <LayoutGrid size={18} className="text-indigo-400" />
              <h2 className="section-title">Categorias</h2>
            </div>
            <div className="category-grid">
              {categories.filter(c => c.id !== 'all').map(category => {
                const count = tools.filter(t => t.category === category.id).length;
                return (
                  <div
                    key={category.id}
                    onClick={() => navigate(`/category/${category.id}`)}
                    className="category-card"
                    style={{ '--cat-color': category.color } as React.CSSProperties}
                  >
                    <div className="category-icon" style={{ background: `rgba(${category.color === '#ef4444' ? '239,68,68' : category.color === '#10b981' ? '16,185,129' : category.color === '#06b6d4' ? '6,182,212' : category.color === '#f59e0b' ? '245,158,11' : category.color === '#8b5cf6' ? '139,92,246' : '236,72,153'}, 0.1)` }}>
                      {categoryIcons2[category.id]}
                    </div>
                    <div className="category-name">{category.name}</div>
                    <div className="category-count">{count} ferramentas</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Favorites */}
          {favoriteTools.length > 0 && (
            <div className="section">
              <div className="section-header">
                <Star size={18} className="text-amber-400" />
                <h2 className="section-title">Favoritos</h2>
              </div>
              <ToolCardGrid tools={favoriteTools} />
            </div>
          )}

          {/* Recent */}
          {recentTools.length > 0 && (
            <div className="section">
              <div className="section-header">
                <Clock size={18} className="text-cyan-400" />
                <h2 className="section-title">Recentes</h2>
              </div>
              <ToolCardGrid tools={recentTools} />
            </div>
          )}
        </>
      )}

      {/* All Tools / Search Results */}
      <div className="section">
        <div className="section-header">
          {showSearch ? <Search size={18} className="text-indigo-400" /> : <TrendingUp size={18} className="text-indigo-400" />}
          <h2 className="section-title">
            {showSearch ? `Resultados para "${searchQuery}"` : 'Todas as Ferramentas'}
          </h2>
          {showSearch && <span className="section-count">{filteredTools.length}</span>}
        </div>
        {filteredTools.length > 0 ? (
          <ToolCardGrid tools={filteredTools} />
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Search size={28} />
            </div>
            <p className="empty-state-title">Nenhuma ferramenta encontrada</p>
            <p className="empty-state-desc">Tente buscar por outro termo</p>
          </div>
        )}
      </div>
    </div>
  );
}
