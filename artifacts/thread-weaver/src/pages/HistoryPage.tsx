import { useState } from 'react';
import { History, Search, Trash2, ArrowRight, Filter, Download } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { formatDate, formatTimeAgo } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function HistoryPage() {
  const { history, deleteGeneration, loadGeneration } = useAppStore();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const navigate = useNavigate();

  const filtered = history.filter(g => {
    const matchSearch = !search || g.snapshot.name.toLowerCase().includes(search.toLowerCase()) || g.input.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === 'all' || g.snapshot.entityType === filterType;
    return matchSearch && matchType;
  });

  const handleOpen = (id: string) => {
    loadGeneration(id);
    navigate('/app/generate');
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteGeneration(id);
    toast.success('Generation deleted');
  };

  const exportHistory = () => {
    const data = history.map(g => ({
      id: g.id,
      name: g.snapshot.name,
      input: g.input,
      entityType: g.snapshot.entityType,
      chain: g.snapshot.chain,
      createdAt: formatDate(g.createdAt),
      threads: g.threads.length,
    }));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `threadgen-history-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('History exported');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-5 animate-slide-up">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <History className="w-5 h-5" /> History
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">{history.length} generation{history.length !== 1 ? 's' : ''} saved</p>
        </div>
        {history.length > 0 && (
          <Button size="sm" variant="outline" onClick={exportHistory} className="gap-1.5 text-xs">
            <Download className="w-3.5 h-3.5" /> Export
          </Button>
        )}
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or input..."
            className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={filterType}
          onChange={e => setFilterType(e.target.value)}
          className="text-xs px-3 py-2.5 rounded-lg bg-muted border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="all">All types</option>
          <option value="token">Token</option>
          <option value="wallet">Wallet</option>
          <option value="protocol">Protocol</option>
          <option value="xHandle">X Handle</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <History className="w-10 h-10 text-muted-foreground/20 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">
            {history.length === 0
              ? 'No generations yet. Generate your first thread!'
              : 'No results match your search.'}
          </p>
          {history.length === 0 && (
            <Button size="sm" variant="outline" onClick={() => navigate('/app/generate')} className="mt-4 gap-1.5 text-xs">
              Go to Generate
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(g => (
            <div
              key={g.id}
              onClick={() => handleOpen(g.id)}
              className="panel panel-interactive p-4 flex items-center justify-between group cursor-pointer"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h3 className="text-sm font-medium truncate group-hover:text-primary transition-colors">{g.snapshot.name}</h3>
                  <Badge variant="outline" className="text-[9px] uppercase shrink-0">{g.snapshot.entityType}</Badge>
                  <Badge variant="secondary" className="text-[9px] uppercase shrink-0">{g.snapshot.chain}</Badge>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                  <span className="font-mono text-[10px] truncate max-w-[160px]">{g.input}</span>
                  <span>·</span>
                  <span>{formatDate(g.createdAt)}</span>
                  <span>·</span>
                  <span>{formatTimeAgo(g.createdAt)}</span>
                  <span>·</span>
                  <span>{g.threads.length} thread{g.threads.length !== 1 ? 's' : ''}</span>
                  <span>·</span>
                  <span>{g.settings.tone}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 ml-3 shrink-0">
                <button
                  onClick={e => handleDelete(e, g.id)}
                  className="p-1.5 rounded-md opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive transition-all text-muted-foreground"
                  aria-label="Delete generation"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
