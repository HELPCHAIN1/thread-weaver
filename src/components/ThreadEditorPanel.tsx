import { useState } from 'react';
import { Copy, Check, Plus, Trash2, Sparkles, ArrowDown, ArrowUp } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { TONES, X_POST_LIMIT } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function ThreadEditorPanel() {
  const { currentThreads, updatePost, addPost, removePost, swapHook, swapCTA, regenerateThread, settings } = useAppStore();
  const [activeThread, setActiveThread] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const thread = currentThreads[activeThread];
  if (!thread) return null;

  const copyText = (text: string, id?: string) => {
    navigator.clipboard.writeText(text);
    if (id) { setCopiedId(id); setTimeout(() => setCopiedId(null), 1500); }
    toast.success('Copied to clipboard');
  };

  const copyFullThread = () => {
    const full = thread.posts.map((p, i) => `${i + 1}/${thread.posts.length}\n${p.content}`).join('\n\n---\n\n');
    copyText(full, 'full');
  };

  const exportMarkdown = () => {
    const md = thread.posts.map((p, i) => `### ${i + 1}/${thread.posts.length}\n\n${p.content}`).join('\n\n---\n\n');
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'thread.md'; a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported as Markdown');
  };

  const exportPlainText = () => {
    const txt = thread.posts.map((p, i) => `[${i + 1}/${thread.posts.length}]\n${p.content}`).join('\n\n');
    const blob = new Blob([txt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'thread.txt'; a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported as Text');
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Thread Editor</h3>
        <div className="flex items-center gap-1.5">
          <Badge variant="outline" className="text-[10px]">{thread.posts.length} posts</Badge>
        </div>
      </div>

      {/* Thread version tabs */}
      {currentThreads.length > 1 && (
        <div className="flex gap-1.5 overflow-x-auto">
          {currentThreads.map((t, i) => (
            <button key={t.id} onClick={() => setActiveThread(i)}
              className={`text-xs px-2.5 py-1 rounded-md border shrink-0 transition-colors ${i === activeThread ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
              v{i + 1} ({t.tone})
            </button>
          ))}
        </div>
      )}

      {/* Tone regenerate */}
      <div>
        <label className="text-xs text-muted-foreground mb-1.5 block">Regenerate in tone:</label>
        <div className="flex flex-wrap gap-1">
          {TONES.map(t => (
            <button key={t.value} onClick={() => regenerateThread(t.value)}
              className={`text-[10px] px-2 py-0.5 rounded border transition-colors ${settings.tone === t.value ? 'border-primary text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hook variants */}
      {thread.hooks.length > 1 && (
        <div>
          <label className="text-xs font-medium mb-1.5 block">Hook Variants</label>
          <div className="space-y-1.5">
            {thread.hooks.map((h, i) => (
              <button key={h.id} onClick={() => swapHook(thread.id, h.id)}
                className="w-full text-left p-2 rounded-md border border-border bg-muted/30 hover:bg-muted text-xs transition-colors">
                <span className="text-[10px] text-muted-foreground">Hook {i + 1}:</span>
                <p className="mt-0.5 line-clamp-2">{h.content}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Posts */}
      <div className="space-y-2">
        {thread.posts.map((post, idx) => {
          const overLimit = post.charCount > X_POST_LIMIT;
          return (
            <div key={post.id} className="panel p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-muted-foreground">{idx + 1}/{thread.posts.length}</span>
                  {post.isHook && <Badge variant="secondary" className="text-[9px]">HOOK</Badge>}
                  {post.isCTA && <Badge variant="secondary" className="text-[9px]">CTA</Badge>}
                </div>
                <div className="flex items-center gap-1">
                  <span className={`text-[10px] font-mono ${overLimit ? 'text-destructive' : 'text-muted-foreground'}`}>
                    {post.charCount}/{X_POST_LIMIT}
                  </span>
                  <button onClick={() => copyText(post.content, post.id)} className="p-1 rounded hover:bg-muted transition-colors">
                    {copiedId === post.id ? <Check className="w-3 h-3 text-success" /> : <Copy className="w-3 h-3 text-muted-foreground" />}
                  </button>
                  {thread.posts.length > 1 && (
                    <button onClick={() => removePost(thread.id, post.id)} className="p-1 rounded hover:bg-muted transition-colors">
                      <Trash2 className="w-3 h-3 text-muted-foreground hover:text-destructive" />
                    </button>
                  )}
                </div>
              </div>
              <textarea
                value={post.content}
                onChange={e => updatePost(thread.id, post.id, e.target.value)}
                className="w-full bg-transparent text-xs leading-relaxed resize-none min-h-[80px] focus:outline-none placeholder:text-muted-foreground/50"
                placeholder="Write post content..."
                rows={4}
              />
              {overLimit && <p className="text-[10px] text-destructive">Exceeds X character limit by {post.charCount - X_POST_LIMIT}</p>}
              <button onClick={() => addPost(thread.id, post.id)}
                className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors">
                <Plus className="w-3 h-3" /> Add post below
              </button>
            </div>
          );
        })}
      </div>

      {/* CTA variants */}
      {thread.ctas.length > 1 && (
        <div>
          <label className="text-xs font-medium mb-1.5 block">CTA Variants</label>
          <div className="space-y-1.5">
            {thread.ctas.map((c, i) => (
              <button key={c.id} onClick={() => swapCTA(thread.id, c.id)}
                className="w-full text-left p-2 rounded-md border border-border bg-muted/30 hover:bg-muted text-xs transition-colors">
                <span className="text-[10px] text-muted-foreground">CTA {i + 1}:</span>
                <p className="mt-0.5 line-clamp-2">{c.content}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Export actions */}
      <div className="space-y-2 pt-2 border-t border-border">
        <Button size="sm" onClick={copyFullThread} className="w-full gap-1.5 text-xs">
          {copiedId === 'full' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          Copy Full Thread
        </Button>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={exportMarkdown} className="flex-1 text-xs">Export .md</Button>
          <Button size="sm" variant="outline" onClick={exportPlainText} className="flex-1 text-xs">Export .txt</Button>
        </div>
      </div>
    </div>
  );
}
