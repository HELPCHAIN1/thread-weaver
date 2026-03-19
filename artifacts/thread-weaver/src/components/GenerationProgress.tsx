import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { GenerationPhase } from '@/types';

const PHASES: { key: GenerationPhase; label: string; description: string }[] = [
  { key: 'parsing', label: 'Parsing input', description: 'Identifying entity type and chain' },
  { key: 'fetching', label: 'Fetching data', description: 'Pulling on-chain metrics' },
  { key: 'normalizing', label: 'Normalizing', description: 'Standardizing data formats' },
  { key: 'analyzing', label: 'Analyzing metrics', description: 'Extracting insights and signals' },
  { key: 'charting', label: 'Creating charts', description: 'Building time-series visualizations' },
  { key: 'writing', label: 'Writing thread', description: 'Generating publish-ready content' },
];

const phaseOrder = PHASES.map(p => p.key);

export default function GenerationProgress({ phase }: { phase: GenerationPhase }) {
  const currentIdx = phaseOrder.indexOf(phase);

  return (
    <div className="mt-4 space-y-2">
      {PHASES.map((p, i) => {
        const isActive = p.key === phase;
        const isDone = currentIdx > i;
        return (
          <motion.div
            key={p.key}
            initial={{ opacity: 0.3 }}
            animate={{ opacity: isDone || isActive ? 1 : 0.35 }}
            className="flex items-center gap-3"
          >
            <div className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center transition-all duration-300 ${
              isDone ? 'bg-success/20 text-success' : isActive ? 'bg-primary/20' : 'bg-muted'
            }`}>
              {isDone ? (
                <Check className="w-3 h-3 text-success" />
              ) : isActive ? (
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse-glow" />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-xs transition-colors ${isActive ? 'text-foreground font-medium' : isDone ? 'text-muted-foreground' : 'text-muted-foreground/40'}`}>
                {p.label}
              </p>
              {isActive && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="text-[10px] text-muted-foreground mt-0.5"
                >
                  {p.description}
                </motion.p>
              )}
            </div>
            {isActive && (
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '32px' }}
                transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
                className="h-0.5 rounded-full bg-primary/60"
              />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
