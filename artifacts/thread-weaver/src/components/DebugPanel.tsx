import { useState } from 'react';
import { Bug, ChevronDown, ChevronUp, CheckCircle, XCircle, AlertTriangle, Cpu, Clock, Zap } from 'lucide-react';
import type { GenerationDebug } from '@/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface DebugPanelProps {
  debug: GenerationDebug | null;
  phase: string;
  snapshot: any | null;
  settings: any;
}

export default function DebugPanel({ debug, phase, snapshot, settings }: DebugPanelProps) {
  const [open, setOpen] = useState(false);

  if (!debug && phase === 'idle') return null;

  return (
    <div className={cn('rounded-lg border text-xs font-mono overflow-hidden', debug?.fallbackMode ? 'border-warning/30 bg-warning/5' : 'border-border bg-muted/30')}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-2 px-3 py-2 hover:bg-muted/50 transition-colors"
      >
        <Bug className="w-3 h-3 text-muted-foreground shrink-0" />
        <span className="text-muted-foreground">Generation Debug</span>
        {debug?.fallbackMode && (
          <Badge variant="outline" className="text-[9px] text-warning border-warning/40 ml-1">FALLBACK</Badge>
        )}
        {debug && !debug.fallbackMode && (
          <Badge variant="outline" className="text-[9px] text-success border-success/40 ml-1">AI ✓</Badge>
        )}
        <span className="ml-auto text-muted-foreground/50">
          {open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </span>
      </button>

      {open && (
        <div className="border-t border-border p-3 space-y-3">
          {/* Phase / status */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-muted-foreground">phase:</span>
            <span className={cn('font-semibold', phase === 'success' ? 'text-success' : phase === 'failed' ? 'text-destructive' : 'text-warning')}>{phase}</span>
            {debug?.generationTimeMs != null && (
              <span className="flex items-center gap-1 text-muted-foreground">
                <Clock className="w-2.5 h-2.5" /> {debug.generationTimeMs}ms
              </span>
            )}
          </div>

          {debug && (
            <>
              {/* AI call status */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Cpu className="w-3 h-3 text-muted-foreground" />
                  <span className="text-muted-foreground">ai_called:</span>
                  {debug.aiCalled
                    ? <span className="text-success flex items-center gap-1"><CheckCircle className="w-2.5 h-2.5" /> true</span>
                    : <span className="text-destructive flex items-center gap-1"><XCircle className="w-2.5 h-2.5" /> false</span>
                  }
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground ml-5">fallback_mode:</span>
                  <span className={debug.fallbackMode ? 'text-warning' : 'text-success'}>
                    {String(debug.fallbackMode)}
                  </span>
                </div>
                {debug.fallbackReason && (
                  <div className="flex items-start gap-2 ml-5">
                    <span className="text-muted-foreground shrink-0">fallback_reason:</span>
                    <span className="text-warning break-all">{debug.fallbackReason}</span>
                  </div>
                )}
                {debug.model && (
                  <div className="flex items-center gap-2 ml-5">
                    <span className="text-muted-foreground">model:</span>
                    <span className="text-foreground">{debug.model}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 ml-5">
                  <span className="text-muted-foreground">post_count:</span>
                  <span className="text-foreground">{debug.postCount}</span>
                </div>
              </div>

              {/* Provider status */}
              {debug.providerStatus && Object.keys(debug.providerStatus).length > 0 && (
                <div>
                  <p className="text-muted-foreground mb-1">provider_status:</p>
                  <div className="ml-3 space-y-0.5">
                    {Object.entries(debug.providerStatus).map(([k, v]) => (
                      <div key={k} className="flex items-center gap-2">
                        {v === 'ok'
                          ? <CheckCircle className="w-2.5 h-2.5 text-success" />
                          : v === 'failed'
                          ? <XCircle className="w-2.5 h-2.5 text-destructive" />
                          : <AlertTriangle className="w-2.5 h-2.5 text-muted-foreground" />
                        }
                        <span className="text-muted-foreground">{k}:</span>
                        <span className={v === 'ok' ? 'text-success' : v === 'failed' ? 'text-destructive' : 'text-muted-foreground'}>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Generation settings sent */}
              <div>
                <p className="text-muted-foreground mb-1">settings_sent:</p>
                <pre className="ml-3 text-[9px] text-foreground/70 bg-muted/50 rounded p-2 overflow-x-auto whitespace-pre-wrap break-all">
                  {JSON.stringify({
                    tone: settings?.tone,
                    threadLength: settings?.threadLength,
                    customPostCount: settings?.customPostCount,
                    emojiDensity: settings?.emojiDensity,
                    ctaStyle: settings?.ctaStyle,
                    includeRisks: settings?.includeRisks,
                  }, null, 2)}
                </pre>
              </div>

              {/* Research summary */}
              {snapshot && (
                <div>
                  <p className="text-muted-foreground mb-1">research_summary:</p>
                  <pre className="ml-3 text-[9px] text-foreground/70 bg-muted/50 rounded p-2 overflow-x-auto whitespace-pre-wrap break-all">
                    {JSON.stringify({
                      name: snapshot.name,
                      type: snapshot.entityType,
                      chain: snapshot.chain,
                      providers: snapshot.providers,
                      isFallback: snapshot.isFallback,
                      metrics_count: Object.keys(snapshot.metrics || {}).length,
                      insights_count: snapshot.insights?.length,
                      narrativeAngles: snapshot.narrativeAngles?.length,
                      opportunities: snapshot.opportunities?.length,
                      risks: snapshot.risks?.length,
                      missingData: snapshot.missingData?.length,
                    }, null, 2)}
                  </pre>
                </div>
              )}

              {debug.error && (
                <div className="p-2 rounded bg-destructive/10 border border-destructive/20">
                  <p className="text-destructive text-[9px]">{debug.error}</p>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
