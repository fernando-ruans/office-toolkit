import { useState } from 'react';
import { Search, Moon, Sun } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { useNavigate } from 'react-router-dom';

export default function Header() {
  const { theme, setTheme } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="header">
      <div className="header-search">
        <Search className="header-search-icon" />
        <input
          type="text"
          placeholder="Buscar ferramentas..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={handleSearch}
          className="header-search-input"
        />
      </div>
      <div className="header-actions">
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="header-btn"
          title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
