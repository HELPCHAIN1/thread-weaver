import { useState } from 'react';
import { History, Search, Trash2, Copy, Eye, Filter, ArrowRight } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { formatDate, formatTimeAgo } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export default function HistoryPage() {
  const { history, deleteGeneration, loadGeneration } = useAppStore();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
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

  const handleDuplicate = (id: string) => {
    loadGeneration(id);
    navigate('/app/generate');
    toast.success('Loaded as new draft');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold flex items-center gap-2"><History className="w-5 h-5" /> History</h1>
        <span className="text-xs text-muted-foreground">{history.length} generations</span>
      </div>

      {/* Search & filter */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or input..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
        </div>
        <select value={filterType} onChange={e => setFilterType(e.target.value)}
          className="text-xs px-3 py-2 rounded-lg bg-muted border border-border text-foreground">
          <option value="all">All types</option>
          <option value="token">Token</option>
          <option value="wallet">Wallet</option>
          <option value="protocol">Protocol</option>
          <option value="xHandle">X Handle</option>
        </select>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <History className="w-10 h-10 text-muted-foreground/20 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">{history.length === 0 ? 'No generations yet. Generate your first thread!' : 'No results match your search.'}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(g => (
            <div key={g.id} className="panel p-4 flex items-center justify-between group hover:border-primary/30 transition-colors">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-sm font-medium truncate">{g.snapshot.name}</h3>
                  <Badge variant="outline" className="text-[10px] uppercase shrink-0">{g.snapshot.entityType}</Badge>
                  <Badge variant="secondary" className="text-[10px] uppercase shrink-0">{g.snapshot.chain}</Badge>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{formatDate(g.createdAt)}</span>
                  <span>·</span>
                  <span>{formatTimeAgo(g.createdAt)}</span>
                  <span>·</span>
                  <span>{g.threads.length} thread{g.threads.length !== 1 ? 's' : ''}</span>
                  <span>·</span>
                  <span className="capitalize">{g.settings.tone}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button size="sm" variant="ghost" onClick={() => handleOpen(g.id)} className="text-xs gap-1 h-7">
                  <Eye className="w-3 h-3" /> Open
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleDuplicate(g.id)} className="text-xs gap-1 h-7">
                  <Copy className="w-3 h-3" /> Clone
                </Button>
                <Button size="sm" variant="ghost" onClick={() => { deleteGeneration(g.id); toast.success('Deleted'); }} className="text-xs h-7 text-destructive hover:text-destructive">
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
