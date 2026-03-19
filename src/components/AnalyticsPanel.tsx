import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Minus, AlertTriangle, Target, Lightbulb, Shield, ExternalLink } from 'lucide-react';
import type { EntitySnapshot, InsightBlock, ChartSeries } from '@/types';
import { formatNumber, formatPercent, formatAddress } from '@/lib/format';
import { Badge } from '@/components/ui/badge';

function MetricCard({ label, value, change, source }: { label: string; value: string | number | null; change?: number | null; source?: string }) {
  return (
    <div className="panel p-3 space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
        {source && <span className="text-[9px] text-muted-foreground/50">{source}</span>}
      </div>
      <p className="text-lg font-bold">{value != null ? formatNumber(value) : '—'}</p>
      {change != null && (
        <div className={`flex items-center gap-1 text-xs ${change > 0 ? 'text-success' : change < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
          {change > 0 ? <TrendingUp className="w-3 h-3" /> : change < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
          {formatPercent(change)}
        </div>
      )}
    </div>
  );
}

function ChartCard({ series }: { series: ChartSeries }) {
  const chartColor = 'hsl(var(--primary))';
  const chartColor2 = 'hsl(var(--accent))';
  return (
    <div className="panel p-3">
      <h4 className="text-xs font-medium mb-3">{series.label}</h4>
      <ResponsiveContainer width="100%" height={160}>
        {series.type === 'bar' ? (
          <BarChart data={series.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="x" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" tickLine={false} />
            <YAxis tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" tickLine={false} width={40} tickFormatter={v => formatNumber(v)} />
            <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 11 }} />
            <Bar dataKey="y" fill={chartColor2} radius={[2, 2, 0, 0]} />
          </BarChart>
        ) : series.type === 'area' ? (
          <AreaChart data={series.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="x" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" tickLine={false} />
            <YAxis tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" tickLine={false} width={40} tickFormatter={v => formatNumber(v)} />
            <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 11 }} />
            <Area type="monotone" dataKey="y" stroke={chartColor} fill={chartColor} fillOpacity={0.1} strokeWidth={2} />
          </AreaChart>
        ) : (
          <LineChart data={series.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="x" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" tickLine={false} />
            <YAxis tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" tickLine={false} width={40} tickFormatter={v => formatNumber(v)} />
            <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 11 }} />
            <Line type="monotone" dataKey="y" stroke={chartColor} strokeWidth={2} dot={false} />
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

function InsightCard({ insight }: { insight: InsightBlock }) {
  const icons = { growth: TrendingUp, risk: AlertTriangle, opportunity: Lightbulb, signal: Target, caution: Shield, neutral: Minus };
  const colors = { growth: 'text-success', risk: 'text-destructive', opportunity: 'text-accent', signal: 'text-primary', caution: 'text-warning', neutral: 'text-muted-foreground' };
  const Icon = icons[insight.type];
  return (
    <div className="panel p-3">
      <div className="flex items-start gap-2">
        <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${colors[insight.type]}`} />
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <h4 className="text-xs font-medium">{insight.title}</h4>
            <Badge variant="outline" className="text-[9px] px-1 py-0">{insight.confidence}</Badge>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{insight.description}</p>
          {insight.sourceBasis && <p className="text-[10px] text-muted-foreground/60 mt-1">Source: {insight.sourceBasis}</p>}
        </div>
      </div>
    </div>
  );
}

export default function AnalyticsPanel({ snapshot }: { snapshot: EntitySnapshot }) {
  const m = snapshot.metrics;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      {/* Entity header */}
      <div className="panel p-4">
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold">{snapshot.name}</h2>
              {snapshot.symbol && <Badge variant="outline" className="text-xs">{snapshot.symbol}</Badge>}
            </div>
            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
              <Badge variant="secondary" className="text-[10px] uppercase">{snapshot.entityType}</Badge>
              <Badge variant="secondary" className="text-[10px] uppercase">{snapshot.chain}</Badge>
              {snapshot.address && <span className="font-mono">{formatAddress(snapshot.address)}</span>}
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            {snapshot.providers.map(p => <Badge key={p} variant="outline" className="text-[9px]">{p}</Badge>)}
          </div>
        </div>
        {snapshot.partial && (
          <p className="text-xs text-warning bg-warning/10 rounded-md px-2 py-1 mt-2">⚠ Partial data — some providers did not return results.</p>
        )}
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <MetricCard label="Holders" value={m.holders as any} change={m.holders_24h_change as any} />
        <MetricCard label="Volume 24h" value={m.volume_24h as any} />
        <MetricCard label="Price" value={`$${formatNumber(m.price as any)}`} change={m.price_change_24h as any} />
        <MetricCard label="Market Cap" value={m.market_cap as any} />
        <MetricCard label="TVL" value={m.tvl as any} />
        <MetricCard label="Fees 24h" value={m.fees_24h as any} />
        <MetricCard label="TX Count 24h" value={m.tx_count_24h as any} />
        <MetricCard label="Top 10 Concentration" value={`${m.top10_concentration}%`} />
      </div>

      {/* Charts */}
      <div>
        <h3 className="text-sm font-semibold mb-3">Charts</h3>
        <div className="grid lg:grid-cols-2 gap-3">
          {snapshot.charts.map(c => <ChartCard key={c.label} series={c} />)}
        </div>
      </div>

      {/* Insights */}
      <div>
        <h3 className="text-sm font-semibold mb-3">Insights & Signals</h3>
        <div className="grid lg:grid-cols-2 gap-2">
          {snapshot.insights.map(i => <InsightCard key={i.id} insight={i} />)}
        </div>
      </div>

      {/* Source trace */}
      {snapshot.sourceTraces.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold mb-3">Source Trace</h3>
          <div className="panel overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-2 font-medium text-muted-foreground">Source</th>
                  <th className="text-left p-2 font-medium text-muted-foreground">Metric</th>
                  <th className="text-left p-2 font-medium text-muted-foreground">Value</th>
                  <th className="text-left p-2 font-medium text-muted-foreground">Confidence</th>
                </tr>
              </thead>
              <tbody>
                {snapshot.sourceTraces.map(st => (
                  <tr key={st.id} className="border-b border-border last:border-0">
                    <td className="p-2">{st.source}</td>
                    <td className="p-2 text-muted-foreground">{st.metric}</td>
                    <td className="p-2 font-mono">{String(st.value)}</td>
                    <td className="p-2">
                      <Badge variant={st.confidence === 'high' ? 'default' : 'outline'} className="text-[9px]">{st.confidence}</Badge>
                    </td>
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
