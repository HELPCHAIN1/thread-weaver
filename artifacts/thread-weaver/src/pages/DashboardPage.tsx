import { Link } from 'react-router-dom';
import { Sparkles, History, Star, Plug, TrendingUp, AlertCircle, Zap, ArrowRight, Plus } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatTimeAgo } from '@/lib/format';
import { INTEGRATIONS } from '@/lib/constants';

function StatCard({ icon: Icon, label, value, color, to }: { icon: any; label: string; value: string | number; color: string; to: string }) {
  return (
    <Link to={to} className="panel p-4 hover:border-primary/30 hover:shadow-md transition-all duration-150 block group">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-4 h-4 ${color}`} />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <span className="text-2xl font-bold group-hover:text-primary transition-colors">{value}</span>
    </Link>
  );
}

export default function DashboardPage() {
  const { history, watchlist, integrationKeys, mode, presets, loadGeneration } = useAppStore();
  const configuredCount = INTEGRATIONS.filter(i => !i.envKey || integrationKeys[i.provider]).length;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 animate-slide-up">
      <div className="panel-raised p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold mb-1">Welcome to ThreadGen</h1>
            <p className="text-sm text-muted-foreground max-w-lg">
              Your Web3 content intelligence workspace. Paste a contract address, wallet, protocol, or X handle to get started.
            </p>
          </div>
          <Link to="/app/generate" className="shrink-0">
            <Button className="gap-1.5">
              <Sparkles className="w-4 h-4" /> New Generation
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={History} label="Generations" value={history.length} color="text-primary" to="/app/history" />
        <StatCard icon={Star} label="Watchlist" value={watchlist.length} color="text-warning" to="/app/watchlist" />
        <StatCard icon={Plug} label="Integrations" value={`${configuredCount}/${INTEGRATIONS.length}`} color="text-accent" to="/app/integrations" />
        <StatCard icon={TrendingUp} label="Presets" value={presets.length} color="text-success" to="/app/presets" />
      </div>

      {mode === 'demo' && (
        <div className="flex items-start gap-3 panel p-4 border-warning/30 bg-warning/5">
          <AlertCircle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-warning">Demo Mode Active</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              All data shown is simulated. Configure integrations and switch to Live Mode for real on-chain data.{' '}
              <Link to="/app/integrations" className="text-primary hover:underline">Set up integrations →</Link>
            </p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Recent generations */}
        <div className="panel p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <History className="w-4 h-4 text-muted-foreground" /> Recent Generations
            </h2>
            <Link to="/app/history" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          {history.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10">
              <Zap className="w-8 h-8 text-muted-foreground/20 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground text-center">No generations yet</p>
              <p className="text-xs text-muted-foreground/60 text-center mt-1">Generate your first thread to see it here</p>
              <Link to="/app/generate">
                <Button size="sm" variant="outline" className="mt-4 gap-1.5 text-xs">
                  <Sparkles className="w-3 h-3" /> Generate your first thread
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-1.5">
              {history.slice(0, 6).map(g => (
                <button
                  key={g.id}
                  onClick={() => loadGeneration(g.id)}
                  className="w-full flex items-center justify-between p-3 rounded-lg bg-muted/40 hover:bg-muted hover:border-primary/20 border border-transparent transition-all duration-150 text-left group"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{g.snapshot.name}</p>
                    <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                      <Badge variant="outline" className="text-[9px] uppercase">{g.snapshot.entityType}</Badge>
                      <span className="text-xs text-muted-foreground">{formatTimeAgo(g.createdAt)}</span>
                      <span className="text-xs text-muted-foreground">· {g.threads.length} thread{g.threads.length !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0 ml-2" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Watchlist */}
        <div className="panel p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <Star className="w-4 h-4 text-muted-foreground" /> Watchlist
            </h2>
            <Link to="/app/watchlist" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          {watchlist.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10">
              <Star className="w-8 h-8 text-muted-foreground/20 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground text-center">No watched entities yet</p>
              <p className="text-xs text-muted-foreground/60 text-center mt-1">Save entities from the Generate page</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {watchlist.slice(0, 6).map(w => (
                <Link
                  key={w.id}
                  to="/app/generate"
                  state={{ prefill: w.input }}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/40 hover:bg-muted border border-transparent hover:border-primary/20 transition-all duration-150 group"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{w.name}</p>
                    <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                      <Badge variant="outline" className="text-[9px] uppercase">{w.entityType}</Badge>
                      <Badge variant="secondary" className="text-[9px] uppercase">{w.chain}</Badge>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0 ml-2">{formatTimeAgo(w.addedAt)}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick generate examples */}
      <div className="panel p-5">
        <h2 className="text-sm font-semibold mb-1.5 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" /> Quick Generate
        </h2>
        <p className="text-xs text-muted-foreground mb-4">Try these examples to see ThreadGen in action</p>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'uniswap', hint: 'protocol' },
            { label: 'aave', hint: 'protocol' },
            { label: '0x1f98...F984', hint: 'token' },
            { label: '@VitalikButerin', hint: 'x handle' },
          ].map(ex => (
            <Link key={ex.label} to="/app/generate" state={{ prefill: ex.label }}>
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-muted/40 hover:bg-muted hover:border-primary/30 transition-all duration-150 group">
                <span className="text-xs font-mono">{ex.label}</span>
                <Badge variant="outline" className="text-[9px] hidden group-hover:flex">{ex.hint}</Badge>
              </button>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
