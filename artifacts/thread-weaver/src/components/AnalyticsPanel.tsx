import { motion } from 'framer-motion';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import {
  TrendingUp, TrendingDown, Minus, AlertTriangle, Target,
  Lightbulb, Shield, Info, Activity, AlertCircle
} from 'lucide-react';
import type { EntitySnapshot, InsightBlock, ChartSeries } from '@/types';
import { formatNumber, formatPlainNumber, formatPercent, formatAddress } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  label: string;
  value: string | number | null;
  change?: number | null;
  source?: string;
  prefix?: string;
}

function MetricCard({ label, value, change, source, prefix = '' }: MetricCardProps) {
  return (
    <div className="panel p-3 space-y-1.5">
      <div className="flex items-center justify-between gap-1">
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{label}</span>
        {source && <span className="text-[9px] text-muted-foreground/50 font-mono shrink-0">{source}</span>}
      </div>
      <p className="text-lg font-bold leading-none">{value != null ? `${prefix}${formatPlainNumber(value)}` : '—'}</p>
      {change != null && (
        <div className={cn('flex items-center gap-1 text-xs', change > 0 ? 'text-success' : change < 0 ? 'text-destructive' : 'text-muted-foreground')}>
          {change > 0 ? <TrendingUp className="w-3 h-3" /> : change < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
          <span>{formatPercent(change)}</span>
        </div>
      )}
    </div>
  );
}

interface ChartCardProps { series: ChartSeries }

function ChartCard({ series }: ChartCardProps) {
  const primaryColor = 'hsl(var(--chart-1))';
  const accentColor = 'hsl(var(--chart-2))';
  const borderColor = 'hsl(var(--border))';
  const mutedFgColor = 'hsl(var(--muted-foreground))';
  const cardColor = 'hsl(var(--card))';

  const tooltipStyle = {
    background: cardColor,
    border: `1px solid ${borderColor}`,
    borderRadius: '8px',
    fontSize: 11,
    padding: '8px 12px',
    boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
  };

  const axisProps = {
    tick: { fontSize: 9, fill: mutedFgColor },
    stroke: 'transparent',
    tickLine: false,
    axisLine: false,
  };

  return (
    <div className="panel p-4">
      <h4 className="text-xs font-semibold mb-4 text-foreground">{series.label}</h4>
      <ResponsiveContainer width="100%" height={150}>
        {series.type === 'bar' ? (
          <BarChart data={series.data} margin={{ left: -8, right: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={borderColor} vertical={false} />
            <XAxis dataKey="x" {...axisProps} interval="preserveStartEnd" />
            <YAxis {...axisProps} width={44} tickFormatter={v => formatPlainNumber(v)} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'hsl(var(--muted)/0.5)' }} />
            <Bar dataKey="y" fill={accentColor} radius={[3, 3, 0, 0]} maxBarSize={12} />
          </BarChart>
        ) : series.type === 'area' ? (
          <AreaChart data={series.data} margin={{ left: -8, right: 4 }}>
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={primaryColor} stopOpacity={0.2} />
                <stop offset="95%" stopColor={primaryColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={borderColor} vertical={false} />
            <XAxis dataKey="x" {...axisProps} interval="preserveStartEnd" />
            <YAxis {...axisProps} width={44} tickFormatter={v => formatPlainNumber(v)} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area type="monotone" dataKey="y" stroke={primaryColor} strokeWidth={2} fill="url(#areaGrad)" dot={false} activeDot={{ r: 4, strokeWidth: 0 }} />
          </AreaChart>
        ) : (
          <LineChart data={series.data} margin={{ left: -8, right: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={borderColor} vertical={false} />
            <XAxis dataKey="x" {...axisProps} interval="preserveStartEnd" />
            <YAxis {...axisProps} width={44} tickFormatter={v => formatPlainNumber(v)} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line type="monotone" dataKey="y" stroke={primaryColor} strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 0 }} />
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

const INSIGHT_CONFIG: Record<InsightBlock['type'], { icon: typeof TrendingUp; color: string; bg: string; border: string }> = {
  growth: { icon: TrendingUp, color: 'text-success', bg: 'bg-success/10', border: 'border-success/20' },
  signal: { icon: Activity, color: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/20' },
  opportunity: { icon: Target, color: 'text-accent', bg: 'bg-accent/10', border: 'border-accent/20' },
  risk: { icon: AlertTriangle, color: 'text-destructive', bg: 'bg-destructive/10', border: 'border-destructive/20' },
  caution: { icon: AlertCircle, color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/20' },
  neutral: { icon: Info, color: 'text-muted-foreground', bg: 'bg-muted', border: 'border-border' },
};

function InsightCard({ insight }: { insight: InsightBlock }) {
  const cfg = INSIGHT_CONFIG[insight.type];
  const Icon = cfg.icon;

  return (
    <div className={cn('panel border p-3 space-y-2', cfg.border)}>
      <div className="flex items-start gap-2.5">
        <div className={cn('w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5', cfg.bg)}>
          <Icon className={cn('w-3.5 h-3.5', cfg.color)} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h4 className="text-xs font-semibold leading-tight">{insight.title}</h4>
            {insight.value && (
              <span className={cn('text-[10px] font-mono font-bold px-1.5 py-0.5 rounded', cfg.bg, cfg.color)}>
                {insight.value}
              </span>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">{insight.description}</p>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <Badge variant={insight.confidence === 'high' ? 'default' : 'outline'} className="text-[9px] px-1.5 py-0">
              {insight.confidence} confidence
            </Badge>
            {insight.sourceBasis && (
              <span className="text-[9px] text-muted-foreground/60">via {insight.sourceBasis}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface AnalyticsPanelProps { snapshot: EntitySnapshot }

export default function AnalyticsPanel({ snapshot }: AnalyticsPanelProps) {
  const m = snapshot.metrics;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Entity header */}
      <div className="panel-raised p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0 font-bold text-primary text-sm">
            {snapshot.symbol?.slice(0, 2) || snapshot.name.slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold">{snapshot.name}</h2>
              {snapshot.symbol && <span className="text-xs text-muted-foreground font-mono">{snapshot.symbol}</span>}
              <Badge variant="outline" className="text-[10px] uppercase">{snapshot.entityType}</Badge>
              <Badge variant="secondary" className="text-[10px] uppercase">{snapshot.chain}</Badge>
            </div>
            {snapshot.address && (
              <p className="text-[10px] text-muted-foreground font-mono mt-0.5">
                {formatAddress(snapshot.address, 8)}
              </p>
            )}
            {snapshot.partial && (
              <p className="text-[10px] text-warning mt-1 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Partial data — some metrics unavailable
              </p>
            )}
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs text-muted-foreground">Snapshot</p>
            <p className="text-[10px] font-mono text-muted-foreground/60">
              {new Date(snapshot.timestamp).toLocaleTimeString()}
            </p>
          </div>
        </div>
      </div>

      {/* Key metrics */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Key Metrics</h3>
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
          <MetricCard label="Holders" value={m.holders as number} change={m.holders_24h_change as number} source="Birdeye" />
          <MetricCard label="Price" value={m.price as number} change={m.price_change_24h as number} prefix="$" source="Demo" />
          <MetricCard label="Vol 24h" value={m.volume_24h as number} source="Demo" />
          <MetricCard label="Vol 7d" value={m.volume_7d as number} source="Demo" />
          <MetricCard label="Market Cap" value={m.market_cap as number} source="Demo" />
          <MetricCard label="FDV" value={m.fdv as number} source="Demo" />
          {m.tvl != null && <MetricCard label="TVL" value={m.tvl as number} source="DefiLlama" />}
          {m.fees_24h != null && <MetricCard label="Fees 24h" value={m.fees_24h as number} source="Demo" />}
          <MetricCard label="Tx Count 24h" value={m.tx_count_24h as number} source="Demo" />
          <MetricCard label="Top 10 Conc." value={`${m.top10_concentration}%`} source="Demo" />
        </div>
      </div>

      {/* Charts */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">30-Day Charts</h3>
        <div className="grid lg:grid-cols-2 gap-3">
          {snapshot.charts.map(c => <ChartCard key={c.label} series={c} />)}
        </div>
      </div>

      {/* Insights */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Insights & Signals</h3>
        <div className="grid lg:grid-cols-2 gap-2">
          {snapshot.insights.map(i => <InsightCard key={i.id} insight={i} />)}
        </div>
      </div>

      {/* Source trace */}
      {snapshot.sourceTraces.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Source Trace</h3>
          <div className="panel overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  {['Source', 'Metric', 'Value', 'Confidence', 'Notes'].map(h => (
                    <th key={h} className="text-left p-2.5 font-medium text-muted-foreground text-[10px] uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {snapshot.sourceTraces.map(st => (
                  <tr key={st.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="p-2.5 font-medium">{st.source}</td>
                    <td className="p-2.5 text-muted-foreground font-mono text-[10px]">{st.metric}</td>
                    <td className="p-2.5 font-mono font-semibold">{String(st.value)}</td>
                    <td className="p-2.5">
                      <Badge
                        variant={st.confidence === 'high' ? 'default' : st.confidence === 'medium' ? 'secondary' : 'outline'}
                        className="text-[9px]"
                      >
                        {st.confidence}
                      </Badge>
                    </td>
                    <td className="p-2.5 text-muted-foreground text-[10px]">{st.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
}
