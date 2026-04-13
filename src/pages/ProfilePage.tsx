import { useState } from 'react';
import { useApp } from '../store/AppContext';
import { User, Camera, Save, Heart, Clock } from 'lucide-react';

export default function ProfilePage() {
  const { profile, updateProfile } = useApp();
  const [name, setName] = useState(profile.name);
  const [editing, setEditing] = useState(false);

  const handleAvatarUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => updateProfile({ avatar: reader.result as string });
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const handleSave = () => {
    updateProfile({ name });
    setEditing(false);
  };

  const historyCount = JSON.parse(localStorage.getItem('ot-history') || '[]').length;

  return (
    <div className="animate-slide-up max-w-xl">
      <h1 className="text-xl font-bold mb-6">Perfil</h1>

      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            {profile.avatar ? <img src={profile.avatar} alt={profile.name} /> : profile.name.charAt(0).toUpperCase()}
            <button onClick={handleAvatarUpload} className="profile-avatar-edit">
              <Camera size={12} />
            </button>
          </div>
          <div className="flex-1">
            {editing ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="profile-name-input border-b border-indigo-500 focus:outline-none pb-1"
                  autoFocus
                />
                <button onClick={handleSave} className="text-indigo-400 hover:text-indigo-300 transition-colors">
                  <Save size={18} />
                </button>
              </div>
            ) : (
              <div>
                <h2 className="text-xl font-bold text-slate-100">{name}</h2>
                <button onClick={() => setEditing(true)} className="text-xs text-indigo-400 hover:underline mt-1">
                  Editar nome
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="profile-stats">
          <div className="profile-stat">
            <div className="profile-stat-value text-amber-400">{profile.favoriteTools.length}</div>
            <div className="profile-stat-label flex items-center justify-center gap-1"><Heart size={10} />Favoritos</div>
          </div>
          <div className="profile-stat">
            <div className="profile-stat-value text-cyan-400">{historyCount}</div>
            <div className="profile-stat-label flex items-center justify-center gap-1"><Clock size={10} />Tarefas</div>
          </div>
          <div className="profile-stat">
            <div className="profile-stat-value text-indigo-400">{profile.theme === 'dark' ? '🌙' : '☀️'}</div>
            <div className="profile-stat-label">{profile.theme === 'dark' ? 'Escuro' : 'Claro'}</div>
          </div>
        </div>
      </div>

      <div className="settings-card mt-4">
        <h3 className="settings-card-title">Dados salvos localmente</h3>
        <div className="space-y-2 text-sm text-slate-400">
          {['Tema', 'Nome e avatar', 'Ferramentas favoritas', 'Histórico de tarefas', 'Nenhuma data enviada para servidores'].map(item => (
            <div key={item} className="flex items-center gap-2">
              <span className="text-emerald-400">✓</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
