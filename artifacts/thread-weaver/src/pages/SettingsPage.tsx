import { Settings as SettingsIcon, AlertCircle, CheckCircle } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { TONES, CTA_STYLES, SUPPORTED_CHAINS } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

function SectionHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-sm font-semibold">{title}</h2>
      {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
    </div>
  );
}

function ToggleButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'text-xs px-2.5 py-1.5 rounded-lg border transition-all duration-150 font-medium',
        active
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-border text-muted-foreground hover:text-foreground hover:border-primary/40'
      )}
    >
      {children}
    </button>
  );
}

export default function SettingsPage() {
  const { settings, setSettings, mode, setMode } = useAppStore();

  const handleSave = () => {
    toast.success('Settings saved');
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6 animate-slide-up">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <SettingsIcon className="w-5 h-5" /> Settings
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">Configure default generation behavior and application mode</p>
      </div>

      {/* Mode */}
      <div className="panel p-5">
        <SectionHeader title="Application Mode" description="Switch between demo (simulated) and live (real on-chain) data" />
        <div className="flex gap-2">
          {(['demo', 'live'] as const).map(m => (
            <button
              key={m}
              onClick={() => { setMode(m); toast.success(`Switched to ${m} mode`); }}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 text-sm py-2.5 rounded-lg border transition-all duration-150 capitalize font-medium',
                mode === m
                  ? m === 'demo'
                    ? 'border-warning/40 bg-warning/10 text-warning'
                    : 'border-success/40 bg-success/10 text-success'
                  : 'border-border text-muted-foreground hover:text-foreground hover:border-primary/30'
              )}
            >
              {mode === m ? (
                m === 'demo'
                  ? <AlertCircle className="w-3.5 h-3.5" />
                  : <CheckCircle className="w-3.5 h-3.5" />
              ) : null}
              {m} Mode
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-2.5">
          {mode === 'demo'
            ? 'Using simulated data. Configure integrations on the Integrations page and switch to Live Mode for real data.'
            : 'Using configured integrations for real on-chain data. Ensure your API keys are set up in Integrations.'}
        </p>
      </div>

      {/* Default generation settings */}
      <div className="panel p-5 space-y-5">
        <SectionHeader title="Default Generation Settings" description="These defaults apply when you start a new generation" />

        <div>
          <label className="text-[10px] font-medium text-muted-foreground mb-2 block uppercase tracking-wider">Default Tone</label>
          <div className="flex flex-wrap gap-1.5">
            {TONES.map(t => (
              <ToggleButton key={t.value} active={settings.tone === t.value} onClick={() => setSettings({ tone: t.value })}>
                {t.label}
              </ToggleButton>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[10px] font-medium text-muted-foreground mb-2 block uppercase tracking-wider">Thread Length</label>
          <div className="flex gap-1.5">
            {(['short', 'medium', 'long'] as const).map(l => (
              <ToggleButton key={l} active={settings.threadLength === l} onClick={() => setSettings({ threadLength: l })}>
                {l.charAt(0).toUpperCase() + l.slice(1)}
              </ToggleButton>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[10px] font-medium text-muted-foreground mb-2 block uppercase tracking-wider">CTA Style</label>
          <div className="flex flex-wrap gap-1.5">
            {CTA_STYLES.map(c => (
              <ToggleButton key={c.value} active={settings.ctaStyle === c.value} onClick={() => setSettings({ ctaStyle: c.value })}>
                {c.label}
              </ToggleButton>
            ))}
          </div>
        </div>

        <div>
          <label className="text-[10px] font-medium text-muted-foreground mb-2 block uppercase tracking-wider">Chain Preference</label>
          <select
            value={settings.chainPreference}
            onChange={e => setSettings({ chainPreference: e.target.value as any })}
            className="w-full text-xs py-2.5 px-3 rounded-lg bg-muted border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="unknown">Auto-detect</option>
            {SUPPORTED_CHAINS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>

        <div>
          <label className="text-[10px] font-medium text-muted-foreground mb-2 block uppercase tracking-wider">
            Emoji Density: {settings.emojiDensity}/5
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

        <div className="space-y-3">
          <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider block">Content Options</label>
          {[
            { key: 'includeRisks', label: 'Include risk signals', desc: 'Adds caution and risk insights to threads' },
            { key: 'includeComparisons', label: 'Include comparisons', desc: 'Compares to similar protocols or tokens' },
            { key: 'includeSourceTrace', label: 'Include source attribution', desc: 'Links metrics back to data providers' },
            { key: 'includeAlternateHooks', label: 'Generate hook variants', desc: 'Creates multiple opening tweet options' },
            { key: 'includeChartCaptions', label: 'Include chart captions', desc: 'Adds context to data visualizations' },
          ].map(opt => (
            <label key={opt.key} className="flex items-start gap-3 cursor-pointer group p-2 rounded-lg hover:bg-muted/50 transition-colors">
              <input
                type="checkbox"
                checked={(settings as any)[opt.key]}
                onChange={e => setSettings({ [opt.key]: e.target.checked } as any)}
                className="w-4 h-4 accent-primary rounded mt-0.5"
              />
              <div>
                <p className="text-sm font-medium group-hover:text-primary transition-colors">{opt.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{opt.desc}</p>
              </div>
            </label>
          ))}
        </div>

        <Button onClick={handleSave} size="sm" className="gap-1.5 text-xs">
          Save Settings
        </Button>
      </div>

      {/* Data & Privacy */}
      <div className="panel p-5">
        <SectionHeader title="Data & Privacy" description="All data is stored locally in your browser" />
        <div className="space-y-2 text-xs text-muted-foreground">
          <p>• Generation history, presets, and watchlist are persisted in browser localStorage</p>
          <p>• API keys are stored locally and never sent to any third-party server</p>
          <p>• In Demo mode, all data is simulated — no external API calls are made</p>
          <p>• Clearing browser data will reset all settings and history</p>
        </div>
      </div>
    </div>
  );
}
