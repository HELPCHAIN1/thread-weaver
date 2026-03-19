import { useState } from 'react';
import { Sliders, Plus, Edit3, Copy, Trash2, Check, X } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { PRESET_MODES, CTA_STYLES } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { UserPreset } from '@/types';

function RangeField({ label, value, onChange, min = 1, max = 5 }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">{label}</label>
        <span className="text-xs font-mono text-primary font-semibold">{value}/{max}</span>
      </div>
      <input
        type="range" min={min} max={max} step={1}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full accent-primary h-1"
      />
    </div>
  );
}

interface PresetFormProps {
  initial?: Partial<UserPreset>;
  onSave: (data: Omit<UserPreset, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

function PresetForm({ initial, onSave, onCancel }: PresetFormProps) {
  const [form, setForm] = useState({
    name: initial?.name || '',
    mode: initial?.mode || 'balanced',
    hookIntensity: initial?.hookIntensity ?? 3,
    emojiDensity: initial?.emojiDensity ?? 2,
    ctaStyle: initial?.ctaStyle || 'engage',
    lineBreakStyle: initial?.lineBreakStyle || 'normal',
    punchiness: initial?.punchiness ?? 3,
    riskAppetite: initial?.riskAppetite ?? 3,
    shortSentenceBias: initial?.shortSentenceBias ?? false,
    casualVsAnalytical: initial?.casualVsAnalytical ?? 3,
    isDefault: false,
  });

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = () => {
    if (!form.name.trim()) { toast.error('Preset name is required'); return; }
    onSave(form as any);
  };

  return (
    <div className="panel p-4 space-y-4 border-primary/30">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">{initial?.name ? 'Edit Preset' : 'New Preset'}</h3>
        <button onClick={onCancel} className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">Name</label>
          <input
            value={form.name}
            onChange={e => set('name', e.target.value)}
            placeholder="My preset..."
            className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div>
          <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">Mode</label>
          <select
            value={form.mode}
            onChange={e => set('mode', e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {PRESET_MODES.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <RangeField label="Hook Intensity" value={form.hookIntensity} onChange={v => set('hookIntensity', v)} />
        <RangeField label="Emoji Density" value={form.emojiDensity} onChange={v => set('emojiDensity', v)} min={0} max={5} />
        <RangeField label="Punchiness" value={form.punchiness} onChange={v => set('punchiness', v)} />
        <RangeField label="Risk Appetite" value={form.riskAppetite} onChange={v => set('riskAppetite', v)} />
        <div className="sm:col-span-2">
          <RangeField label="Casual → Analytical" value={form.casualVsAnalytical} onChange={v => set('casualVsAnalytical', v)} />
          <div className="flex justify-between text-[9px] text-muted-foreground mt-0.5">
            <span>Casual</span><span>Analytical</span>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">CTA Style</label>
          <select
            value={form.ctaStyle}
            onChange={e => set('ctaStyle', e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {CTA_STYLES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1.5 block">Line Breaks</label>
          <select
            value={form.lineBreakStyle}
            onChange={e => set('lineBreakStyle', e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="tight">Tight</option>
            <option value="normal">Normal</option>
            <option value="spacious">Spacious</option>
          </select>
        </div>
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={form.shortSentenceBias}
          onChange={e => set('shortSentenceBias', e.target.checked)}
          className="w-4 h-4 accent-primary rounded"
        />
        <span className="text-sm">Prefer short sentences</span>
      </label>

      <div className="flex gap-2 pt-1">
        <Button onClick={handleSave} size="sm" className="gap-1.5 text-xs">
          <Check className="w-3.5 h-3.5" /> Save Preset
        </Button>
        <Button onClick={onCancel} size="sm" variant="outline" className="text-xs">Cancel</Button>
      </div>
    </div>
  );
}

export default function PresetsPage() {
  const { presets, addPreset, updatePreset, deletePreset, duplicatePreset } = useAppStore();
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-5 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Sliders className="w-5 h-5" /> Writing Presets
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">{presets.length} preset{presets.length !== 1 ? 's' : ''} · Save your content style</p>
        </div>
        <Button size="sm" onClick={() => setCreating(true)} className="gap-1.5 text-xs">
          <Plus className="w-3.5 h-3.5" /> New Preset
        </Button>
      </div>

      {creating && (
        <PresetForm
          onSave={d => { addPreset(d); setCreating(false); toast.success('Preset created'); }}
          onCancel={() => setCreating(false)}
        />
      )}

      <div className="grid md:grid-cols-2 gap-3">
        {presets.map(p =>
          editingId === p.id ? (
            <PresetForm
              key={p.id}
              initial={p}
              onSave={d => { updatePreset(p.id, d); setEditingId(null); toast.success('Preset updated'); }}
              onCancel={() => setEditingId(null)}
            />
          ) : (
            <div key={p.id} className="panel p-4 group hover:border-primary/30 transition-all duration-150">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <h3 className="text-sm font-medium truncate">{p.name}</h3>
                  {p.isDefault && <Badge variant="secondary" className="text-[9px] shrink-0">Default</Badge>}
                  <Badge variant="outline" className="text-[9px] capitalize shrink-0">{p.mode}</Badge>
                </div>
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setEditingId(p.id)}
                    className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    title="Edit"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => { duplicatePreset(p.id); toast.success('Preset duplicated'); }}
                    className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    title="Duplicate"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  {!p.isDefault && (
                    <button
                      onClick={() => { deletePreset(p.id); toast.success('Preset deleted'); }}
                      className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-x-3 gap-y-1.5 text-[10px] text-muted-foreground">
                {[
                  { label: 'Hook', value: `${p.hookIntensity}/5` },
                  { label: 'Emoji', value: `${p.emojiDensity}/5` },
                  { label: 'Punch', value: `${p.punchiness}/5` },
                  { label: 'Risk', value: `${p.riskAppetite}/5` },
                  { label: 'C→A', value: `${p.casualVsAnalytical}/5` },
                  { label: 'CTA', value: p.ctaStyle },
                  { label: 'Lines', value: p.lineBreakStyle },
                  { label: 'Short', value: p.shortSentenceBias ? '✓' : '—' },
                ].map(r => (
                  <div key={r.label} className="flex items-center gap-1">
                    <span className="text-muted-foreground/60">{r.label}:</span>
                    <span className="font-medium text-foreground/80">{r.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )
        )}
      </div>

      {presets.length === 0 && (
        <div className="text-center py-12">
          <Sliders className="w-10 h-10 text-muted-foreground/20 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No presets yet. Create one to save your writing style.</p>
        </div>
      )}
    </div>
  );
}
