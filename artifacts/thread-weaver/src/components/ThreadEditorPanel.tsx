import { useState, useRef, useEffect } from 'react';
import { Copy, Check, Plus, Trash2, RefreshCw, Download, ChevronDown, ChevronUp } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { TONES, X_POST_LIMIT } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface AutoResizeTextareaProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}

function AutoResizeTextarea({ value, onChange, placeholder, className }: AutoResizeTextareaProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.style.height = 'auto';
      ref.current.style.height = `${ref.current.scrollHeight}px`;
    }
  }, [value]);

  return (
    <textarea
      ref={ref}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn('w-full resize-none overflow-hidden focus:outline-none bg-transparent', className)}
      rows={1}
    />
  );
}

export default function ThreadEditorPanel() {
  const { currentThreads, updatePost, addPost, removePost, swapHook, swapCTA, regenerateThread, settings } = useAppStore();
  const [activeThread, setActiveThread] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showHooks, setShowHooks] = useState(true);
  const [showCTAs, setShowCTAs] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);

  const thread = currentThreads[Math.min(activeThread, currentThreads.length - 1)];
  if (!thread) return null;

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    });
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
    toast.success('Copied to clipboard');
  };

  const copyFullThread = () => {
    const full = thread.posts.map((p, i) => `${i + 1}/${thread.posts.length}\n\n${p.content}`).join('\n\n─────\n\n');
    copyText(full, 'full');
  };

  const exportMarkdown = () => {
    const md = `# Thread: ${thread.tone} tone\n\n` +
      thread.posts.map((p, i) => `## ${i + 1}/${thread.posts.length}${p.isHook ? ' (Hook)' : p.isCTA ? ' (CTA)' : ''}\n\n${p.content}`).join('\n\n---\n\n');
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thread-${thread.tone}-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported as Markdown');
  };

  const exportPlainText = () => {
    const txt = thread.posts.map((p, i) => `[${i + 1}/${thread.posts.length}]\n\n${p.content}`).join('\n\n═════\n\n');
    const blob = new Blob([txt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thread-${thread.tone}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported as plain text');
  };

  const handleRegenerate = async (tone: typeof TONES[number]['value']) => {
    setIsRegenerating(true);
    regenerateThread(tone);
    setTimeout(() => {
      setActiveThread(currentThreads.length);
      setIsRegenerating(false);
    }, 100);
  };

  const totalChars = thread.posts.reduce((acc, p) => acc + p.charCount, 0);
  const overLimitCount = thread.posts.filter(p => p.charCount > X_POST_LIMIT).length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border shrink-0">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">Thread Editor</h3>
          <div className="flex items-center gap-1.5">
            {overLimitCount > 0 && (
              <Badge variant="destructive" className="text-[9px]">{overLimitCount} over limit</Badge>
            )}
            <Badge variant="outline" className="text-[10px]">{thread.posts.length} posts</Badge>
          </div>
        </div>

        {/* Thread version tabs */}
        {currentThreads.length > 1 && (
          <div className="flex gap-1 overflow-x-auto scrollbar-thin pb-1">
            {currentThreads.map((t, i) => (
              <button
                key={t.id}
                onClick={() => setActiveThread(i)}
                className={cn(
                  'text-[10px] px-2.5 py-1 rounded-md border shrink-0 transition-colors capitalize',
                  i === activeThread
                    ? 'border-primary bg-primary/10 text-primary font-medium'
                    : 'border-border text-muted-foreground hover:text-foreground'
                )}
              >
                v{i + 1} · {t.tone}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-4">
        {/* Regenerate controls */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Tone</label>
            {isRegenerating && <span className="text-[10px] text-muted-foreground animate-pulse">Regenerating...</span>}
          </div>
          <div className="flex flex-wrap gap-1">
            {TONES.map(t => (
              <button
                key={t.value}
                onClick={() => handleRegenerate(t.value)}
                disabled={isRegenerating}
                className={cn(
                  'text-[10px] px-2.5 py-1.5 rounded-md border transition-all duration-150 font-medium',
                  settings.tone === t.value
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:text-foreground hover:border-primary/40'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hook variants */}
        {thread.hooks.length > 0 && (
          <div className="panel overflow-hidden">
            <button
              onClick={() => setShowHooks(!showHooks)}
              className="w-full flex items-center justify-between p-3 hover:bg-muted/50 transition-colors"
            >
              <span className="text-xs font-medium">Hook Variants ({thread.hooks.length})</span>
              {showHooks ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
            </button>
            {showHooks && (
              <div className="border-t border-border p-2 space-y-1.5">
                {thread.hooks.map((h, i) => {
                  const isActive = thread.posts[0]?.content === h.content;
                  return (
                    <button
                      key={h.id}
                      onClick={() => swapHook(thread.id, h.id)}
                      className={cn(
                        'w-full text-left p-2.5 rounded-md border text-xs transition-all duration-150',
                        isActive
                          ? 'border-primary/40 bg-primary/5'
                          : 'border-border bg-muted/30 hover:bg-muted hover:border-primary/20'
                      )}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[9px] text-muted-foreground font-medium uppercase tracking-wider">Hook {i + 1}</span>
                        {isActive && <Badge variant="default" className="text-[8px] py-0 px-1">Active</Badge>}
                      </div>
                      <p className="line-clamp-2 leading-relaxed">{h.content}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Posts */}
        <div className="space-y-2">
          {thread.posts.map((post, idx) => {
            const overLimit = post.charCount > X_POST_LIMIT;
            const charPct = Math.min((post.charCount / X_POST_LIMIT) * 100, 100);
            return (
              <div
                key={post.id}
                className={cn(
                  'panel p-3 space-y-2 transition-all duration-150',
                  overLimit && 'border-destructive/40'
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono text-muted-foreground">{idx + 1}/{thread.posts.length}</span>
                    {post.isHook && <Badge variant="secondary" className="text-[9px] py-0 px-1.5">HOOK</Badge>}
                    {post.isCTA && <Badge variant="secondary" className="text-[9px] py-0 px-1.5">CTA</Badge>}
                  </div>
                  <div className="flex items-center gap-1">
                    <span className={cn('text-[10px] font-mono tabular-nums', overLimit ? 'text-destructive font-semibold' : 'text-muted-foreground')}>
                      {post.charCount}/{X_POST_LIMIT}
                    </span>
                    <button
                      onClick={() => copyText(post.content, post.id)}
                      className="p-1 rounded hover:bg-muted transition-colors"
                      aria-label="Copy post"
                    >
                      {copiedId === post.id
                        ? <Check className="w-3 h-3 text-success" />
                        : <Copy className="w-3 h-3 text-muted-foreground" />
                      }
                    </button>
                    {thread.posts.length > 2 && !post.isHook && !post.isCTA && (
                      <button
                        onClick={() => { removePost(thread.id, post.id); toast.success('Post removed'); }}
                        className="p-1 rounded hover:bg-muted transition-colors group"
                        aria-label="Remove post"
                      >
                        <Trash2 className="w-3 h-3 text-muted-foreground group-hover:text-destructive transition-colors" />
                      </button>
                    )}
                  </div>
                </div>

                <AutoResizeTextarea
                  value={post.content}
                  onChange={v => updatePost(thread.id, post.id, v)}
                  placeholder="Write post content..."
                  className="text-xs leading-relaxed min-h-[72px] placeholder:text-muted-foreground/40"
                />

                {/* Char bar */}
                <div className="h-0.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all duration-150', overLimit ? 'bg-destructive' : charPct > 80 ? 'bg-warning' : 'bg-primary/50')}
                    style={{ width: `${charPct}%` }}
                  />
                </div>

                {overLimit && (
                  <p className="text-[10px] text-destructive">
                    {post.charCount - X_POST_LIMIT} chars over limit — X may split this post
                  </p>
                )}

                <button
                  onClick={() => addPost(thread.id, post.id)}
                  className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground hover:text-primary transition-colors"
                >
                  <Plus className="w-3 h-3" /> Insert post below
                </button>
              </div>
            );
          })}
        </div>

        {/* CTA variants */}
        {thread.ctas.length > 0 && (
          <div className="panel overflow-hidden">
            <button
              onClick={() => setShowCTAs(!showCTAs)}
              className="w-full flex items-center justify-between p-3 hover:bg-muted/50 transition-colors"
            >
              <span className="text-xs font-medium">CTA Variants ({thread.ctas.length})</span>
              {showCTAs ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
            </button>
            {showCTAs && (
              <div className="border-t border-border p-2 space-y-1.5">
                {thread.ctas.map((c, i) => {
                  const isActive = thread.posts[thread.posts.length - 1]?.content === c.content;
                  return (
                    <button
                      key={c.id}
                      onClick={() => swapCTA(thread.id, c.id)}
                      className={cn(
                        'w-full text-left p-2.5 rounded-md border text-xs transition-all duration-150',
                        isActive
                          ? 'border-primary/40 bg-primary/5'
                          : 'border-border bg-muted/30 hover:bg-muted hover:border-primary/20'
                      )}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[9px] text-muted-foreground font-medium uppercase tracking-wider">CTA {i + 1}</span>
                        {isActive && <Badge variant="default" className="text-[8px] py-0 px-1">Active</Badge>}
                      </div>
                      <p className="line-clamp-2 leading-relaxed">{c.content}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Export footer */}
      <div className="p-4 border-t border-border space-y-2 shrink-0 bg-card/50">
        <div className="flex items-center justify-between mb-1">
          <p className="text-[10px] text-muted-foreground">{thread.posts.length} posts · {totalChars} total chars</p>
          {overLimitCount > 0 && (
            <p className="text-[10px] text-destructive">{overLimitCount} post{overLimitCount > 1 ? 's' : ''} over limit</p>
          )}
        </div>
        <Button size="sm" onClick={copyFullThread} className="w-full gap-1.5 text-xs">
          {copiedId === 'full' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          Copy Full Thread
        </Button>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={exportMarkdown} className="flex-1 text-xs gap-1.5">
            <Download className="w-3 h-3" /> .md
          </Button>
          <Button size="sm" variant="outline" onClick={exportPlainText} className="flex-1 text-xs gap-1.5">
            <Download className="w-3 h-3" /> .txt
          </Button>
        </div>
      </div>
    </div>
  );
}
