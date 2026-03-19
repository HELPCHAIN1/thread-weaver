import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, History, Star, Plug, TrendingUp, AlertCircle, Zap, ArrowRight } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { Button } from '@/components/ui/button';
import { formatTimeAgo } from '@/lib/format';
import { INTEGRATIONS } from '@/lib/constants';

export default function DashboardPage() {
  const { history, watchlist, integrationKeys, mode, presets } = useAppStore();
  const configuredCount = INTEGRATIONS.filter(i => i.envKey === '' || integrationKeys[i.provider]).length;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 animate-slide-up">
      {/* Welcome */}
      <div className="panel-raised p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold mb-1">Welcome to ThreadGen</h1>
            <p className="text-sm text-muted-foreground">Your Web3 content intelligence workspace. Paste an address or protocol to get started.</p>
          </div>
          <Link to="/app/generate">
            <Button className="gap-1.5">
              <Sparkles className="w-4 h-4" /> New Generation
            </Button>
          </Link>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { icon: History, label: 'Generations', value: history.length, color: 'text-primary' },
          { icon: Star, label: 'Watchlist', value: watchlist.length, color: 'text-warning' },
          { icon: Plug, label: 'Integrations', value: `${configuredCount}/${INTEGRATIONS.length}`, color: 'text-accent' },
          { icon: TrendingUp, label: 'Presets', value: presets.length, color: 'text-success' },
        ].map(s => (
          <div key={s.label} className="panel p-4">
            <div className="flex items-center gap-2 mb-2">
              <s.icon className={`w-4 h-4 ${s.color}`} />
              <span className="text-xs text-muted-foreground">{s.label}</span>
            </div>
            <span className="text-2xl font-bold">{s.value}</span>
          </div>
        ))}
      </div>

      {/* Mode notice */}
      {mode === 'demo' && (
        <div className="flex items-start gap-3 panel p-4 border-warning/30 bg-warning/5">
          <AlertCircle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-warning">Demo Mode Active</p>
            <p className="text-xs text-muted-foreground mt-0.5">Data shown is simulated. Configure integrations and switch to Live Mode for real on-chain data.</p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Recent generations */}
        <div className="panel p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold flex items-center gap-2"><History className="w-4 h-4 text-muted-foreground" /> Recent Generations</h2>
            <Link to="/app/history" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          {history.length === 0 ? (
            <div className="text-center py-8">
              <Zap className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No generations yet</p>
              <Link to="/app/generate">
                <Button size="sm" variant="outline" className="mt-3 gap-1 text-xs">
                  <Sparkles className="w-3 h-3" /> Generate your first thread
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {history.slice(0, 5).map(g => (
                <button key={g.id} onClick={() => useAppStore.getState().loadGeneration(g.id)}
                  className="w-full flex items-center justify-between p-3 rounded-md bg-muted/50 hover:bg-muted transition-colors text-left">
                  <div>
                    <p className="text-sm font-medium truncate max-w-[200px]">{g.snapshot.name}</p>
                    <p className="text-xs text-muted-foreground">{g.snapshot.entityType} · {formatTimeAgo(g.createdAt)}</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Watchlist */}
        <div className="panel p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold flex items-center gap-2"><Star className="w-4 h-4 text-muted-foreground" /> Watchlist</h2>
            <Link to="/app/watchlist" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          {watchlist.length === 0 ? (
            <div className="text-center py-8">
              <Star className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No watched entities yet</p>
              <p className="text-xs text-muted-foreground mt-1">Save entities from the Generate page</p>
            </div>
          ) : (
            <div className="space-y-2">
              {watchlist.slice(0, 5).map(w => (
                <div key={w.id} className="flex items-center justify-between p-3 rounded-md bg-muted/50">
                  <div>
                    <p className="text-sm font-medium">{w.name}</p>
                    <p className="text-xs text-muted-foreground">{w.entityType} · {w.chain}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{formatTimeAgo(w.addedAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick generate */}
      <div className="panel p-6 text-center">
        <h2 className="text-sm font-semibold mb-2">Quick Generate</h2>
        <p className="text-xs text-muted-foreground mb-4">Try these examples to see ThreadGen in action</p>
        <div className="flex flex-wrap justify-center gap-2">
          {['uniswap', 'aave', '0x1f98...F984', '@VitalikButerin'].map(ex => (
            <Link key={ex} to="/app/generate" state={{ prefill: ex }}>
              <Button size="sm" variant="outline" className="text-xs font-mono">{ex}</Button>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
