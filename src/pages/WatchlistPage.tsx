import { useState } from 'react';
import { Star, Trash2, Sparkles, MessageSquare, Save } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { formatTimeAgo } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export default function WatchlistPage() {
  const { watchlist, removeFromWatchlist, updateWatchlistNote } = useAppStore();
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const navigate = useNavigate();

  const startEditNote = (id: string, current: string) => { setEditingNote(id); setNoteText(current); };
  const saveNote = (id: string) => { updateWatchlistNote(id, noteText); setEditingNote(null); toast.success('Note saved'); };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold flex items-center gap-2"><Star className="w-5 h-5" /> Watchlist</h1>
        <span className="text-xs text-muted-foreground">{watchlist.length} entities</span>
      </div>

      {watchlist.length === 0 ? (
        <div className="text-center py-16">
          <Star className="w-10 h-10 text-muted-foreground/20 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No watched entities yet.</p>
          <p className="text-xs text-muted-foreground mt-1">Add entities from the Generate page after analysis.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {watchlist.map(w => (
            <div key={w.id} className="panel p-4 group">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-medium">{w.name}</h3>
                  <Badge variant="outline" className="text-[10px] uppercase">{w.entityType}</Badge>
                  <Badge variant="secondary" className="text-[10px] uppercase">{w.chain}</Badge>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="sm" variant="ghost" onClick={() => navigate('/app/generate', { state: { prefill: w.input } })} className="text-xs h-7 gap-1">
                    <Sparkles className="w-3 h-3" /> Generate
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => { removeFromWatchlist(w.id); toast.success('Removed'); }} className="text-xs h-7 text-destructive hover:text-destructive">
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
              <p className="text-xs text-muted-foreground font-mono mb-2">{w.input}</p>
              {editingNote === w.id ? (
                <div className="flex gap-2">
                  <input value={noteText} onChange={e => setNoteText(e.target.value)} className="flex-1 bg-muted border border-border rounded px-2 py-1 text-xs focus:outline-none" placeholder="Add a note..." />
                  <Button size="sm" variant="outline" onClick={() => saveNote(w.id)} className="text-xs h-7 gap-1"><Save className="w-3 h-3" /></Button>
                </div>
              ) : (
                <button onClick={() => startEditNote(w.id, w.notes)} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                  <MessageSquare className="w-3 h-3" /> {w.notes || 'Add note...'}
                </button>
              )}
              <p className="text-[10px] text-muted-foreground mt-2">{formatTimeAgo(w.addedAt)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
