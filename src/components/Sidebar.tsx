import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutGrid, FileText, Image, FileSpreadsheet, Type, Shield, Palette,
  Home, Clock, Star, Settings, Wrench
} from 'lucide-react';
import { categories } from '../data/tools';
import { useApp } from '../store/AppContext';

export default function Sidebar() {
  const location = useLocation();
  const { profile } = useApp();

  const getIcon = (icon: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      'file-text': <FileText className="sidebar-link-icon" />,
      'image': <Image className="sidebar-link-icon" />,
      'file-spreadsheet': <FileSpreadsheet className="sidebar-link-icon" />,
      'type': <Type className="sidebar-link-icon" />,
      'shield': <Shield className="sidebar-link-icon" />,
      'palette': <Palette className="sidebar-link-icon" />,
    };
    return iconMap[icon] || <Wrench className="sidebar-link-icon" />;
  };

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const categoryColors: Record<string, string> = {
    'pdf': '#ef4444',
    'image': '#10b981',
    'document': '#06b6d4',
    'text': '#f59e0b',
    'security': '#8b5cf6',
    'design': '#ec4899',
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <Wrench size={20} />
        </div>
        <span className="sidebar-brand-text">Office Toolkit</span>
      </div>

      <nav className="sidebar-nav">
        <Link
          to="/"
          className={`sidebar-link ${isActive('/') ? 'active' : ''}`}
        >
          <Home className="sidebar-link-icon" />
          Home
        </Link>
        <Link
          to="/history"
          className={`sidebar-link ${isActive('/history') ? 'active' : ''}`}
        >
          <Clock className="sidebar-link-icon" />
          Histórico
        </Link>
        {profile.favoriteTools.length > 0 && (
          <Link
            to="/favorites"
            className={`sidebar-link ${isActive('/favorites') ? 'active' : ''}`}
          >
            <Star className="sidebar-link-icon" />
            Favoritos
          </Link>
        )}

        <div className="sidebar-section-label">Categorias</div>

        {categories.filter(c => c.id !== 'all').map(category => {
          const count = 5; // approximate
          return (
            <Link
              key={category.id}
              to={`/category/${category.id}`}
              className={`sidebar-link ${isActive(`/category/${category.id}`) ? 'active' : ''}`}
            >
              <span style={{ color: categoryColors[category.id] || '#64748b' }}>{getIcon(category.icon)}</span>
              {category.name}
            </Link>
          );
        })}

        <Link
          to="/settings"
          className={`sidebar-link ${isActive('/settings') ? 'active' : ''}`}
        >
          <Settings className="sidebar-link-icon" />
          Configurações
        </Link>
      </nav>

      <div className="sidebar-footer">
        <Link to="/profile" className="sidebar-user">
          <div className="sidebar-user-avatar">
            {profile.avatar ? (
              <img src={profile.avatar} alt={profile.name} />
            ) : (
              profile.name.charAt(0).toUpperCase()
            )}
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{profile.name}</div>
            <div className="sidebar-user-role">Perfil</div>
          </div>
        </Link>
      </div>
    </aside>
  );
}
