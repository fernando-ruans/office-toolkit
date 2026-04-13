import { Star, Eye, ArrowRight } from 'lucide-react';
import { Tool } from '../types';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppContext';

interface ToolCardProps {
  tool: Tool;
}

const categoryColors: Record<string, { bg: string; border: string }> = {
  'pdf': { bg: 'rgba(239, 68, 68, 0.1)', border: 'rgba(239, 68, 68, 0.2)' },
  'image': { bg: 'rgba(16, 185, 129, 0.1)', border: 'rgba(16, 185, 129, 0.2)' },
  'document': { bg: 'rgba(6, 182, 212, 0.1)', border: 'rgba(6, 182, 212, 0.2)' },
  'text': { bg: 'rgba(245, 158, 11, 0.1)', border: 'rgba(245, 158, 11, 0.2)' },
  'security': { bg: 'rgba(139, 92, 246, 0.1)', border: 'rgba(139, 92, 246, 0.2)' },
  'design': { bg: 'rgba(236, 72, 153, 0.1)', border: 'rgba(236, 72, 153, 0.2)' },
};

const toolIcons: Record<string, string> = {
  'files': '📑', 'scissors': '✂️', 'minimize': '📦', 'rotate-cw': '🔄',
  'move': '↔️', 'image': '🖼️', 'file-image': '📄', 'droplets': '💧',
  'hash': '#️⃣', 'lock': '🔒', 'unlock': '🔓', 'pen-tool': '✒️',
  'minimize-2': '🗜️', 'scaling': '📐', 'crop': '✂️', 'rotate-ccw': '↩️',
  'repeat': '🔁', 'eraser': '🧹', 'box': '📦', 'file-output': '📤',
  'eye-off': '👁️🗨️', 'layers': '📚', 'file-text': '📄', 'file-type': '📝',
  'code': '💻', 'table': '📊', 'braces': '{}', 'file-spreadsheet': '📈',
  'combine': '🔗', 'file-code': '🌐', 'markdown': '📝', 'type': '🔤',
  'copy-check': '✅', 'arrow-down-up': '↕️', 'search': '🔍', 'align-left': '📄',
  'link': '🔗', 'code-2': '🌐', 'scan': '🔍', 'count': '🔢',
  'fingerprint': '👆', 'key': '🔑', 'encode': '🔐', 'decode': '🔓',
  'link-2': '🔗', 'card-key': '🎫', 'qr-code': '📱', 'scan-barcode': '📊',
  'pipette': '🎨', 'palette': '🎨', 'gradient': '🌈', 'accessibility': '♿',
};

export default function ToolCard({ tool }: ToolCardProps) {
  const navigate = useNavigate();
  const { profile, toggleFavorite } = useApp();
  const isFavorite = profile.favoriteTools.includes(tool.id);

  const colors = categoryColors[tool.category] || { bg: 'rgba(99, 102, 241, 0.1)', border: 'rgba(99, 102, 241, 0.2)' };
  const icon = toolIcons[tool.icon] || '🔧';

  return (
    <div
      className="tool-card animate-slide-up"
      onClick={() => navigate(`/tool/${tool.id}`)}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleFavorite(tool.id);
        }}
        className={`tool-card-fav ${isFavorite ? 'active' : ''}`}
      >
        <Star size={14} fill={isFavorite ? 'currentColor' : 'none'} />
      </button>

      <div className="tool-card-icon" style={{ background: colors.bg, border: `1px solid ${colors.border}` }}>
        <span>{icon}</span>
      </div>

      <div className="tool-card-name">{tool.name}</div>
      <div className="tool-card-desc">{tool.description}</div>

      <div className="tool-card-footer">
        <span className="tool-card-badge">{tool.category}</span>
        <div className="flex items-center gap-2">
          {tool.hasPreview && (
            <div className="tool-card-preview">
              <Eye size={12} />
              Preview
            </div>
          )}
          <ArrowRight size={14} className="tool-card-arrow" />
        </div>
      </div>
    </div>
  );
}

interface ToolCardGridProps {
  tools: Tool[];
}

export function ToolCardGrid({ tools }: ToolCardGridProps) {
  return (
    <div className="tools-grid">
      {tools.map((tool, i) => (
        <div key={tool.id} style={{ animationDelay: `${i * 30}ms` }}>
          <ToolCard tool={tool} />
        </div>
      ))}
    </div>
  );
}
