import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Sparkles, ChevronDown, ChevronUp, Star, Info, BookmarkCheck, AlertCircle } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { parseInput, getInputExamples } from '@/lib/parser';
import { TONES, CTA_STYLES, SUPPORTED_CHAINS } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import GenerationProgress from '@/components/GenerationProgress';
import AnalyticsPanel from '@/components/AnalyticsPanel';
import ThreadEditorPanel from '@/components/ThreadEditorPanel';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function GeneratePage() {
  const location = useLocation();
  const { phase, generate, settings, setSettings, currentSnapshot, currentThreads, saveGeneration, mode } = useAppStore();
  const addToWatchlist = useAppStore(s => s.addToWatchlist);
  const watchlist = useAppStore(s => s.watchlist);
  const [input, setInput] = useState((location.state as any)?.prefill || '');
  const [hint, setHint] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [saved, setSaved] = useState(false);
  const [watched, setWatched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const prefill = (location.state as any)?.prefill;
    if (prefill) setInput(prefill);
  }, [location.state]);

  useEffect(() => {
    if (input.trim()) {
      const parsed = parseInput(input);
      setHint(parsed.hint);
    } else {
      setHint('');
    }
    setSaved(false);
    setWatched(false);
  }, [input]);

  useEffect(() => {
    if (currentSnapshot) {
      const isWatched = watchlist.some(w => w.name === currentSnapshot.name);
      setWatched(isWatched);
    }
  }, [currentSnapshot, watchlist]);

  const handleGenerate = () => {
    if (!input.trim() || isGenerating) return;
    setSaved(false);
    generate(input);
  };

  const handleSave = () => {
    saveGeneration();
    setSaved(true);
    toast.success('Generation saved to history');
  };

  const handleWatch = () => {
    if (!currentSnapshot) return;
    addToWatchlist({
      input,
      entityType: currentSnapshot.entityType,
      chain: currentSnapshot.chain,
      name: currentSnapshot.name,
      notes: '',
    });
    setWatched(true);
    toast.success(`${currentSnapshot.name} added to watchlist`);
  };

  const isGenerating = !['idle', 'success', 'failed'].includes(phase);
  const showResults = phase === 'success' && currentSnapshot;

  return (
    <div className="h-full flex flex-col lg:flex-row overflow-hidden">
      {/* Left: Control Panel */}
      <div className="lg:w-[300px] xl:w-[320px] shrink-0 border-b lg:border-b-0 lg:border-r border-border p-4 overflow-y-auto scrollbar-thin bg-card/30 flex flex-col gap-4">
        <div>
          <h2 className="text-sm font-semibold mb-3">Generate Thread</h2>

          {/* Input */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleGenerate()}
                placeholder="Contract, wallet, protocol, or @handle"
                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring font-mono text-xs"
                autoFocus
              />
            </div>

            {hint && (
              <p className="text-[10px] text-muted-foreground flex items-center gap-1.5 px-1">
                <Info className="w-3 h-3 shrink-0" /> {hint}
              </p>
            )}

            {/* Example chips */}
            <div className="flex flex-wrap gap-1">
              {getInputExamples().slice(0, 4).map(ex => (
                <button
                  key={ex.value}
                  onClick={() => setInput(ex.value)}
                  className="text-[10px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors font-mono truncate max-w-[140px]"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tone */}
        <div>
          <label className="text-[10px] font-medium text-muted-foreground mb-2 block uppercase tracking-wider">Tone</label>
          <div className="flex flex-wrap gap-1.5">
            {TONES.map(t => (
              <button
                key={t.value}
                onClick={() => setSettings({ tone: t.value })}
                className={cn(
                  'text-xs px-2.5 py-1.5 rounded-md border transition-all duration-150 font-medium',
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

        {/* Thread length */}
        <div>
          <label className="text-[10px] font-medium text-muted-foreground mb-2 block uppercase tracking-wider">Thread Length</label>
          <div className="flex gap-1.5">
            {(['short', 'medium', 'long'] as const).map(l => (
              <button
                key={l}
                onClick={() => setSettings({ threadLength: l })}
                className={cn(
                  'flex-1 text-xs py-1.5 rounded-md border capitalize transition-all duration-150',
                  settings.threadLength === l
                    ? 'border-primary bg-primary/10 text-primary font-medium'
                    : 'border-border text-muted-foreground hover:text-foreground hover:border-primary/40'
                )}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Advanced toggle */}
        <div>
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors w-full"
          >
            {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            Advanced settings
          </button>

          {showAdvanced && (
            <div className="mt-3 space-y-3 border-t border-border pt-3">
              <div>
                <label className="text-[10px] font-medium text-muted-foreground mb-2 block uppercase tracking-wider">CTA Style</label>
                <div className="flex flex-wrap gap-1.5">
                  {CTA_STYLES.map(c => (
                    <button
                      key={c.value}
                      onClick={() => setSettings({ ctaStyle: c.value })}
                      className={cn(
                        'text-xs px-2 py-1 rounded-md border transition-all duration-150',
                        settings.ctaStyle === c.value
                          ? 'border-primary bg-primary/10 text-primary font-medium'
                          : 'border-border text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-medium text-muted-foreground mb-1.5 block uppercase tracking-wider">
                  Emoji Density: {settings.emojiDensity}
                </label>
                <input
                  type="range" min={0} max={5} step={1}
                  value={settings.emojiDensity}
                  onChange={e => setSettings({ emojiDensity: Number(e.target.value) })}
                  className="w-full accent-primary"
                />
                <div className="flex justify-between text-[9px] text-muted-foreground mt-0.5">
                  <span>None</span><span>Max</span>
                </div>
              </div>

              <div className="space-y-2">
                {[
                  { key: 'includeRisks', label: 'Include risk signals' },
                  { key: 'includeComparisons', label: 'Include comparisons' },
                  { key: 'includeSourceTrace', label: 'Include source attribution' },
                  { key: 'includeAlternateHooks', label: 'Include hook variants' },
                ].map(opt => (
                  <label key={opt.key} className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={(settings as any)[opt.key]}
                      onChange={e => setSettings({ [opt.key]: e.target.checked } as any)}
                      className="w-3 h-3 accent-primary rounded"
                    />
                    <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <Button
          onClick={handleGenerate}
          disabled={!input.trim() || isGenerating}
          className="w-full gap-2 mt-auto"
        >
          <Sparkles className="w-4 h-4" />
          {isGenerating ? 'Generating...' : 'Generate Thread'}
        </Button>

        {isGenerating && <GenerationProgress phase={phase} />}

        {phase === 'success' && currentSnapshot && (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={saved ? 'secondary' : 'outline'}
              onClick={handleSave}
              disabled={saved}
              className="flex-1 text-xs gap-1.5"
            >
              {saved ? <BookmarkCheck className="w-3 h-3 text-success" /> : null}
              {saved ? 'Saved' : 'Save'}
            </Button>
            <Button
              size="sm"
              variant={watched ? 'secondary' : 'outline'}
              onClick={handleWatch}
              disabled={watched}
              className="text-xs gap-1.5"
            >
              <Star className={cn('w-3 h-3', watched && 'fill-warning text-warning')} />
              {watched ? 'Watching' : 'Watch'}
            </Button>
          </div>
        )}

        {phase === 'failed' && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
            <p className="text-xs text-destructive">Generation failed. Check your input and try again.</p>
          </div>
        )}

        {mode === 'demo' && (
          <p className="text-[10px] text-muted-foreground/60 text-center pb-2">
            Demo mode · Simulated data
          </p>
        )}
      </div>

      {/* Center: Analytics */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 min-w-0">
        {currentSnapshot ? (
          <AnalyticsPanel snapshot={currentSnapshot} />
        ) : (
          <div className="flex items-center justify-center h-full min-h-[300px]">
            <div className="text-center max-w-sm">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-primary/40" />
              </div>
              <h3 className="text-sm font-medium mb-2">No data yet</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Enter a contract address, wallet, protocol name, or X handle and click Generate to see analytics and threads.
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5 justify-center">
                {['uniswap', 'aave', '@VitalikButerin'].map(ex => (
                  <button
                    key={ex}
                    onClick={() => setInput(ex)}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground hover:text-foreground transition-colors font-mono"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right: Thread editor */}
      {currentThreads.length > 0 && (
        <div className="lg:w-[360px] xl:w-[380px] shrink-0 border-t lg:border-t-0 lg:border-l border-border overflow-hidden flex flex-col">
          <ThreadEditorPanel />
        </div>
      )}
    </div>
  );
}
