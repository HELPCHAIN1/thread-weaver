import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Sparkles, ChevronDown, Star, Info } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { parseInput, getInputExamples } from '@/lib/parser';
import { TONES, PRESET_MODES, CTA_STYLES, SUPPORTED_CHAINS } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import GenerationProgress from '@/components/GenerationProgress';
import AnalyticsPanel from '@/components/AnalyticsPanel';
import ThreadEditorPanel from '@/components/ThreadEditorPanel';

export default function GeneratePage() {
  const location = useLocation();
  const { phase, generate, settings, setSettings, currentSnapshot, currentThreads, saveGeneration, mode } = useAppStore();
  const [input, setInput] = useState((location.state as any)?.prefill || '');
  const [hint, setHint] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const addToWatchlist = useAppStore(s => s.addToWatchlist);

  useEffect(() => {
    if (input.trim()) {
      const parsed = parseInput(input);
      setHint(parsed.hint);
    } else {
      setHint('');
    }
  }, [input]);

  const handleGenerate = () => {
    if (!input.trim()) return;
    generate(input);
  };

  const handleSave = () => {
    saveGeneration();
  };

  const handleWatch = () => {
    if (!currentSnapshot) return;
    addToWatchlist({
      input, entityType: currentSnapshot.entityType, chain: currentSnapshot.chain,
      name: currentSnapshot.name, notes: '',
    });
  };

  const isGenerating = !['idle', 'success', 'failed'].includes(phase);

  return (
    <div className="h-full flex flex-col lg:flex-row overflow-hidden">
      {/* Left Control Panel */}
      <div className="lg:w-[320px] shrink-0 border-b lg:border-b-0 lg:border-r border-border p-4 overflow-y-auto scrollbar-thin">
        <h2 className="text-sm font-semibold mb-4">Generate Thread</h2>

        {/* Input */}
        <div className="space-y-3 mb-5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleGenerate()}
              placeholder="Contract, wallet, protocol, or @handle"
              className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-muted border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 font-mono"
            />
          </div>
          {hint && <p className="text-xs text-muted-foreground flex items-center gap-1"><Info className="w-3 h-3" /> {hint}</p>}

          {/* Examples */}
          <div className="flex flex-wrap gap-1.5">
            {getInputExamples().slice(0, 3).map(ex => (
              <button key={ex.value} onClick={() => setInput(ex.value)}
                className="text-[10px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground hover:text-foreground transition-colors font-mono truncate max-w-[140px]">
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tone */}
        <div className="mb-4">
          <label className="text-xs font-medium text-muted-foreground mb-2 block">Tone</label>
          <div className="flex flex-wrap gap-1.5">
            {TONES.map(t => (
              <button key={t.value} onClick={() => setSettings({ tone: t.value })}
                className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${settings.tone === t.value ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Preset */}
        <div className="mb-4">
          <label className="text-xs font-medium text-muted-foreground mb-2 block">Style Preset</label>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_MODES.map(p => (
              <button key={p.value} onClick={() => setSettings({ presetId: p.value })}
                className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${settings.presetId === p.value ? 'border-accent bg-accent/10 text-accent' : 'border-border text-muted-foreground hover:text-foreground'}`}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Thread length */}
        <div className="mb-4">
          <label className="text-xs font-medium text-muted-foreground mb-2 block">Thread Length</label>
          <div className="flex gap-1.5">
            {(['short', 'medium', 'long'] as const).map(l => (
              <button key={l} onClick={() => setSettings({ threadLength: l })}
                className={`flex-1 text-xs py-1.5 rounded-md border transition-colors capitalize ${settings.threadLength === l ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* CTA Style */}
        <div className="mb-4">
          <label className="text-xs font-medium text-muted-foreground mb-2 block">CTA Style</label>
          <div className="flex flex-wrap gap-1.5">
            {CTA_STYLES.map(c => (
              <button key={c.value} onClick={() => setSettings({ ctaStyle: c.value })}
                className={`text-xs px-2 py-1 rounded-md border transition-colors ${settings.ctaStyle === c.value ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Chain pref */}
        <div className="mb-4">
          <label className="text-xs font-medium text-muted-foreground mb-2 block">Chain Preference</label>
          <select value={settings.chainPreference} onChange={e => setSettings({ chainPreference: e.target.value as any })}
            className="w-full text-xs py-2 px-3 rounded-md bg-muted border border-border text-foreground">
            <option value="unknown">Auto-detect</option>
            {SUPPORTED_CHAINS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>

        {/* Advanced */}
        <button onClick={() => setShowAdvanced(!showAdvanced)} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-3 w-full">
          <ChevronDown className={`w-3 h-3 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
          Advanced Settings
        </button>
        {showAdvanced && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="space-y-2 mb-4">
            {[
              { key: 'includeRisks', label: 'Include risks' },
              { key: 'includeComparisons', label: 'Include comparisons' },
              { key: 'includeSourceTrace', label: 'Include source trace' },
              { key: 'includeChartCaptions', label: 'Chart captions' },
              { key: 'includeAlternateHooks', label: 'Alternate hooks' },
            ].map(toggle => (
              <label key={toggle.key} className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{toggle.label}</span>
                <button
                  onClick={() => setSettings({ [toggle.key]: !(settings as any)[toggle.key] })}
                  className={`w-8 h-4.5 rounded-full transition-colors relative ${(settings as any)[toggle.key] ? 'bg-primary' : 'bg-muted'}`}>
                  <span className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-primary-foreground transition-transform ${(settings as any)[toggle.key] ? 'left-4' : 'left-0.5'}`} />
                </button>
              </label>
            ))}
            {/* Emoji density */}
            <div>
              <label className="text-xs text-muted-foreground">Emoji Density: {settings.emojiDensity}</label>
              <input type="range" min={0} max={5} value={settings.emojiDensity} onChange={e => setSettings({ emojiDensity: Number(e.target.value) })}
                className="w-full h-1 bg-muted rounded-full appearance-none accent-primary" />
            </div>
          </motion.div>
        )}

        {/* Generate button */}
        <Button onClick={handleGenerate} disabled={!input.trim() || isGenerating} className="w-full gap-2">
          <Sparkles className="w-4 h-4" /> {isGenerating ? 'Generating...' : 'Generate Thread'}
        </Button>

        {/* Progress */}
        {isGenerating && <GenerationProgress phase={phase} />}

        {/* Actions after success */}
        {phase === 'success' && currentSnapshot && (
          <div className="flex gap-2 mt-3">
            <Button size="sm" variant="outline" onClick={handleSave} className="flex-1 text-xs">Save</Button>
            <Button size="sm" variant="outline" onClick={handleWatch} className="text-xs gap-1"><Star className="w-3 h-3" /> Watch</Button>
          </div>
        )}

        {phase === 'failed' && (
          <p className="text-xs text-destructive mt-3">Generation failed. Check input and try again.</p>
        )}
      </div>

      {/* Center + Right panels */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Analytics */}
        <div className="flex-1 overflow-y-auto scrollbar-thin p-4">
          {currentSnapshot ? <AnalyticsPanel snapshot={currentSnapshot} /> : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center max-w-sm">
                <Sparkles className="w-10 h-10 text-muted-foreground/20 mx-auto mb-3" />
                <h3 className="text-sm font-medium mb-1">No data yet</h3>
                <p className="text-xs text-muted-foreground">Enter a contract address, wallet, protocol name, or X handle to generate analytics and threads.</p>
              </div>
            </div>
          )}
        </div>

        {/* Thread editor */}
        {currentThreads.length > 0 && (
          <div className="lg:w-[380px] shrink-0 border-t lg:border-t-0 lg:border-l border-border overflow-y-auto scrollbar-thin">
            <ThreadEditorPanel />
          </div>
        )}
      </div>
    </div>
  );
}
