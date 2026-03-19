import { Settings as SettingsIcon, Save } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { TONES, CTA_STYLES, SUPPORTED_CHAINS, PRESET_MODES } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { settings, setSettings, mode, setMode } = useAppStore();

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6 animate-slide-up">
      <h1 className="text-xl font-bold flex items-center gap-2"><SettingsIcon className="w-5 h-5" /> Settings</h1>

      {/* Mode */}
      <div className="panel p-4">
        <h2 className="text-sm font-semibold mb-3">Application Mode</h2>
        <div className="flex gap-2">
          {(['demo', 'live'] as const).map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`flex-1 text-sm py-2.5 rounded-lg border transition-colors capitalize ${mode === m ? 'border-primary bg-primary/10 text-primary font-medium' : 'border-border text-muted-foreground'}`}>
              {m} Mode
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          {mode === 'demo' ? 'Using simulated data. Configure integrations for live data.' : 'Using configured integrations for real data.'}
        </p>
      </div>

      {/* Default generation settings */}
      <div className="panel p-4 space-y-4">
        <h2 className="text-sm font-semibold">Default Generation Settings</h2>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">Default Tone</label>
          <div className="flex flex-wrap gap-1.5">
            {TONES.map(t => (
              <button key={t.value} onClick={() => setSettings({ tone: t.value })}
                className={`text-xs px-2.5 py-1 rounded-md border ${settings.tone === t.value ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">Default Thread Length</label>
          <div className="flex gap-1.5">
            {(['short', 'medium', 'long'] as const).map(l => (
              <button key={l} onClick={() => setSettings({ threadLength: l })}
                className={`flex-1 text-xs py-1.5 rounded-md border capitalize ${settings.threadLength === l ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">Default CTA Style</label>
          <div className="flex flex-wrap gap-1.5">
            {CTA_STYLES.map(c => (
              <button key={c.value} onClick={() => setSettings({ ctaStyle: c.value })}
                className={`text-xs px-2.5 py-1 rounded-md border ${settings.ctaStyle === c.value ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1.5 block">Default Chain Preference</label>
          <select value={settings.chainPreference} onChange={e => setSettings({ chainPreference: e.target.value as any })}
            className="w-full text-xs py-2 px-3 rounded-md bg-muted border border-border text-foreground">
            <option value="unknown">Auto-detect</option>
            {SUPPORTED_CHAINS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>

        <div>
          <label className="text-xs text-muted-foreground">Emoji Density: {settings.emojiDensity}</label>
          <input type="range" min={0} max={5} value={settings.emojiDensity} onChange={e => setSettings({ emojiDensity: Number(e.target.value) })}
            className="w-full h-1 accent-primary" />
        </div>
      </div>

      {/* Generation toggles */}
      <div className="panel p-4 space-y-3">
        <h2 className="text-sm font-semibold">Generation Behavior</h2>
        {[
          { key: 'includeRisks', label: 'Include risk analysis' },
          { key: 'includeComparisons', label: 'Include comparisons' },
          { key: 'includeSourceTrace', label: 'Include source tracing' },
          { key: 'includeChartCaptions', label: 'Include chart captions in thread' },
          { key: 'includeAlternateHooks', label: 'Generate alternate hooks' },
        ].map(toggle => (
          <label key={toggle.key} className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground text-xs">{toggle.label}</span>
            <button
              onClick={() => setSettings({ [toggle.key]: !(settings as any)[toggle.key] })}
              className={`w-9 h-5 rounded-full transition-colors relative ${(settings as any)[toggle.key] ? 'bg-primary' : 'bg-muted'}`}>
              <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-primary-foreground shadow-sm transition-transform ${(settings as any)[toggle.key] ? 'left-[18px]' : 'left-0.5'}`} />
            </button>
          </label>
        ))}
      </div>

      <Button onClick={() => toast.success('Settings saved')} className="gap-1.5">
        <Save className="w-4 h-4" /> Save Settings
      </Button>
    </div>
  );
}
