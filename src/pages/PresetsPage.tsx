import { useState } from 'react';
import { Sliders, Plus, Copy, Trash2, Edit3, Check, X } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PRESET_MODES, CTA_STYLES } from '@/lib/constants';
import { toast } from 'sonner';
import type { UserPreset, PresetMode, CTAStyle } from '@/types';

function PresetForm({ initial, onSave, onCancel }: { initial?: UserPreset; onSave: (data: any) => void; onCancel: () => void }) {
  const [name, setName] = useState(initial?.name || '');
  const [mode, setMode] = useState<PresetMode>(initial?.mode || 'balanced');
  const [hookIntensity, setHookIntensity] = useState(initial?.hookIntensity || 3);
  const [emojiDensity, setEmojiDensity] = useState(initial?.emojiDensity || 2);
  const [ctaStyle, setCtaStyle] = useState<CTAStyle>(initial?.ctaStyle || 'engage');
  const [punchiness, setPunchiness] = useState(initial?.punchiness || 3);
  const [riskAppetite, setRiskAppetite] = useState(initial?.riskAppetite || 3);
  const [shortSentenceBias, setShortSentenceBias] = useState(initial?.shortSentenceBias || false);
  const [casualVsAnalytical, setCasualVsAnalytical] = useState(initial?.casualVsAnalytical || 3);

  const handleSubmit = () => {
    if (!name.trim()) { toast.error('Name required'); return; }
    onSave({ name, mode, hookIntensity, emojiDensity, ctaStyle, lineBreakStyle: 'normal' as const, punchiness, riskAppetite, shortSentenceBias, casualVsAnalytical, isDefault: false });
  };

  return (
    <div className="panel p-4 space-y-3">
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Preset name" className="w-full bg-muted border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Mode</label>
        <div className="flex flex-wrap gap-1.5">{PRESET_MODES.map(p => (
          <button key={p.value} onClick={() => setMode(p.value)} className={`text-xs px-2 py-1 rounded border ${mode === p.value ? 'border-primary text-primary' : 'border-border text-muted-foreground'}`}>{p.label}</button>
        ))}</div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Hook Intensity', value: hookIntensity, set: setHookIntensity },
          { label: 'Emoji Density', value: emojiDensity, set: setEmojiDensity },
          { label: 'Punchiness', value: punchiness, set: setPunchiness },
          { label: 'Risk Appetite', value: riskAppetite, set: setRiskAppetite },
          { label: 'Analytical ↔ Casual', value: casualVsAnalytical, set: setCasualVsAnalytical },
        ].map(s => (
          <div key={s.label}>
            <label className="text-[10px] text-muted-foreground">{s.label}: {s.value}</label>
            <input type="range" min={1} max={5} value={s.value} onChange={e => s.set(Number(e.target.value))} className="w-full accent-primary h-1" />
          </div>
        ))}
      </div>
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">CTA Style</label>
        <div className="flex flex-wrap gap-1.5">{CTA_STYLES.map(c => (
          <button key={c.value} onClick={() => setCtaStyle(c.value)} className={`text-xs px-2 py-1 rounded border ${ctaStyle === c.value ? 'border-primary text-primary' : 'border-border text-muted-foreground'}`}>{c.label}</button>
        ))}</div>
      </div>
      <label className="flex items-center gap-2 text-xs">
        <input type="checkbox" checked={shortSentenceBias} onChange={e => setShortSentenceBias(e.target.checked)} className="accent-primary" />
        Short sentence bias
      </label>
      <div className="flex gap-2">
        <Button size="sm" onClick={handleSubmit} className="gap-1 text-xs"><Check className="w-3 h-3" /> Save</Button>
        <Button size="sm" variant="outline" onClick={onCancel} className="gap-1 text-xs"><X className="w-3 h-3" /> Cancel</Button>
      </div>
    </div>
  );
}

export default function PresetsPage() {
  const { presets, addPreset, updatePreset, deletePreset, duplicatePreset } = useAppStore();
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold flex items-center gap-2"><Sliders className="w-5 h-5" /> Writing Presets</h1>
        <Button size="sm" onClick={() => setCreating(true)} className="gap-1.5 text-xs"><Plus className="w-3.5 h-3.5" /> New Preset</Button>
      </div>

      {creating && <PresetForm onSave={(d) => { addPreset(d); setCreating(false); toast.success('Preset created'); }} onCancel={() => setCreating(false)} />}

      <div className="grid md:grid-cols-2 gap-3">
        {presets.map(p => (
          editingId === p.id ? (
            <PresetForm key={p.id} initial={p} onSave={(d) => { updatePreset(p.id, d); setEditingId(null); toast.success('Preset updated'); }} onCancel={() => setEditingId(null)} />
          ) : (
            <div key={p.id} className="panel p-4 group hover:border-primary/30 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-medium">{p.name}</h3>
                  {p.isDefault && <Badge variant="secondary" className="text-[9px]">Default</Badge>}
                  <Badge variant="outline" className="text-[9px] capitalize">{p.mode}</Badge>
                </div>
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setEditingId(p.id)} className="p-1 rounded hover:bg-muted"><Edit3 className="w-3 h-3 text-muted-foreground" /></button>
                  <button onClick={() => { duplicatePreset(p.id); toast.success('Duplicated'); }} className="p-1 rounded hover:bg-muted"><Copy className="w-3 h-3 text-muted-foreground" /></button>
                  {!p.isDefault && <button onClick={() => { deletePreset(p.id); toast.success('Deleted'); }} className="p-1 rounded hover:bg-muted"><Trash2 className="w-3 h-3 text-muted-foreground" /></button>}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground">
                <span>Hook: {p.hookIntensity}/5</span>
                <span>Emoji: {p.emojiDensity}/5</span>
                <span>Punch: {p.punchiness}/5</span>
                <span>Risk: {p.riskAppetite}/5</span>
                <span>CTA: {p.ctaStyle}</span>
                <span>{p.shortSentenceBias ? 'Short ✓' : 'Normal'}</span>
              </div>
            </div>
          )
        ))}
      </div>
    </div>
  );
}
