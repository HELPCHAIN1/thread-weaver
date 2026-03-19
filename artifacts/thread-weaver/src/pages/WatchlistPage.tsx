import { useState } from 'react';
import { Star, Trash2, MessageSquare, Save, Sparkles, ExternalLink } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatTimeAgo } from '@/lib/format';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export default function WatchlistPage() {
  const { watchlist, removeFromWatchlist, updateWatchlistNote } = useAppStore();
  const navigate = useNavigate();
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');

  const startEditNote = (id: string, current: string) => {
    setEditingNote(id);
    setNoteText(current);
  };

  const saveNote = (id: string) => {
    updateWatchlistNote(id, noteText);
    setEditingNote(null);
    toast.success('Note saved');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-5 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Star className="w-5 h-5" /> Watchlist
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {watchlist.length} entit{watchlist.length !== 1 ? 'ies' : 'y'} tracked
          </p>
        </div>
      </div>

      {watchlist.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <Star className="w-8 h-8 text-muted-foreground/30" />
          </div>
          <p className="text-sm text-muted-foreground">No watched entities yet</p>
          <p className="text-xs text-muted-foreground/60 mt-1">
            After generating analysis, click "Watch" to track an entity here
          </p>
          <Button size="sm" variant="outline" onClick={() => navigate('/app/generate')} className="mt-4 gap-1.5 text-xs">
            <Sparkles className="w-3 h-3" /> Go Generate
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {watchlist.map(w => (
            <div key={w.id} className="panel p-4 group hover:border-primary/30 transition-all duration-150">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-medium">{w.name}</h3>
                  <Badge variant="outline" className="text-[9px] uppercase">{w.entityType}</Badge>
                  <Badge variant="secondary" className="text-[9px] uppercase">{w.chain}</Badge>
                  <span className="text-[10px] text-muted-foreground">{formatTimeAgo(w.addedAt)}</span>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => navigate('/app/generate', { state: { prefill: w.input } })}
                    className="text-xs h-7 gap-1"
                  >
                    <Sparkles className="w-3 h-3" /> Generate
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => { removeFromWatchlist(w.id); toast.success('Removed from watchlist'); }}
                    className="text-xs h-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>

              <p className="text-[10px] font-mono text-muted-foreground mb-2.5 break-all">{w.input}</p>

              {editingNote === w.id ? (
                <div className="flex gap-2">
                  <input
                    value={noteText}
                    onChange={e => setNoteText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') saveNote(w.id);
                      if (e.key === 'Escape') setEditingNote(null);
                    }}
                    autoFocus
                    className="flex-1 bg-muted border border-border rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="Add a note..."
                  />
                  <Button size="sm" onClick={() => saveNote(w.id)} className="text-xs h-8 gap-1">
                    <Save className="w-3 h-3" /> Save
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setEditingNote(null)} className="text-xs h-8">
                    Cancel
                  </Button>
                </div>
              ) : (
                <button
                  onClick={() => startEditNote(w.id, w.notes)}
                  className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-colors"
                >
                  <MessageSquare className="w-3 h-3" />
                  {w.notes || <span className="italic opacity-60">Add note...</span>}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
