import { motion } from 'framer-motion';
import type { GenerationPhase } from '@/types';

const PHASES: { key: GenerationPhase; label: string }[] = [
  { key: 'parsing', label: 'Parsing input' },
  { key: 'fetching', label: 'Fetching data' },
  { key: 'normalizing', label: 'Normalizing' },
  { key: 'analyzing', label: 'Analyzing metrics' },
  { key: 'charting', label: 'Creating charts' },
  { key: 'writing', label: 'Writing thread' },
];

const phaseOrder = PHASES.map(p => p.key);

export default function GenerationProgress({ phase }: { phase: GenerationPhase }) {
  const currentIdx = phaseOrder.indexOf(phase);

  return (
    <div className="mt-4 space-y-1.5">
      {PHASES.map((p, i) => {
        const isActive = p.key === phase;
        const isDone = currentIdx > i;
        return (
          <div key={p.key} className="flex items-center gap-2.5">
            <div className={`w-2 h-2 rounded-full shrink-0 transition-colors ${isDone ? 'bg-success' : isActive ? 'bg-primary animate-pulse-glow' : 'bg-muted'}`} />
            <span className={`text-xs transition-colors ${isActive ? 'text-foreground font-medium' : isDone ? 'text-muted-foreground' : 'text-muted-foreground/50'}`}>
              {p.label}
            </span>
            {isActive && (
              <motion.div initial={{ width: 0 }} animate={{ width: '40px' }} className="h-0.5 rounded bg-primary/50" />
            )}
          </div>
        );
      })}
    </div>
  );
}
