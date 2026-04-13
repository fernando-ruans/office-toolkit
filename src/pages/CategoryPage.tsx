import { useParams } from 'react-router-dom';
import { ToolCardGrid } from '../components/ToolCard';
import { tools, categories } from '../data/tools';

const categoryIcons2: Record<string, string> = {
  'pdf': '📄', 'image': '🖼️', 'document': '📊', 'text': '🔤', 'security': '🛡️', 'design': '🎨',
};

export default function CategoryPage() {
  const { categoryId } = useParams();
  const category = categories.find(c => c.id === categoryId);
  const categoryTools = tools.filter(t => t.category === categoryId);

  if (!category) return <div className="text-center py-12 text-slate-400">Categoria não encontrada</div>;

  return (
    <div className="animate-slide-up">
      <div className="mb-6">
        <h1 className="text-xl font-bold flex items-center gap-3">
          <span className="text-2xl">{categoryIcons2[category.id]}</span>
          {category.name}
        </h1>
        <p className="text-sm text-slate-400 mt-1">{categoryTools.length} ferramentas disponíveis</p>
      </div>
      <ToolCardGrid tools={categoryTools} />
    </div>
  );
}
