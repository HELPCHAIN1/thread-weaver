import type { EntitySnapshot, NarrativeAngle, InsightBlock, ChartSeries, SourceTrace } from '@/types';
import { generateId } from './format';

function days(n: number): { x: string; y: number }[] {
  const pts: { x: string; y: number }[] = [];
  const now = Date.now();
  for (let i = n; i >= 0; i--) {
    const d = new Date(now - i * 86400000);
    pts.push({ x: `${d.getMonth() + 1}/${d.getDate()}`, y: 0 });
  }
  return pts;
}

function trend(base: number, growth: number, noise: number, n = 30) {
  const pts = days(n);
  pts.forEach((p, i) => { p.y = Math.max(0, Math.round(base + growth * i + (Math.random() - 0.5) * noise)); });
  return pts;
}

export function generateDemoSnapshot(name: string, entityType: string): EntitySnapshot {
  const seed = name.length;
  const holderBase = 10000 + seed * 300;
  const volBase = 1500000 + seed * 100000;

  const holders = trend(holderBase, 150 + seed * 2, 400);
  const volume = trend(volBase, 50000, 800000);
  const txCount = trend(800 + seed * 10, 20, 200);
  const price = trend(1.2 + seed * 0.1, 0.03, 0.2);

  const charts: ChartSeries[] = [
    { label: 'Holder Growth', data: holders, type: 'area' },
    { label: 'Daily Volume ($)', data: volume, type: 'bar' },
    { label: 'Transaction Count', data: txCount, type: 'line' },
    { label: 'Price ($)', data: price, type: 'line' },
  ];

  const holderChange = Math.round(30 + seed * 2);
  const concentration = Math.round(35 + (seed % 20));
  const holderCount = holderBase + 4800;
  const vol24h = volBase + 900000;

  const insights: InsightBlock[] = [
    { id: generateId(), type: 'growth', title: 'Accelerating holder growth', description: `${name} has seen a ${holderChange}% increase in unique holders over the past 30 days. The growth rate is above the 7-day average, suggesting organic adoption is compounding.`, confidence: 'high', sourceBasis: 'Holder count trend', metric: 'holders_30d_change', value: `+${holderChange}%` },
    { id: generateId(), type: 'signal', title: 'Volume spike vs 7-day avg', description: `Trading volume surged 240% in the last 72 hours compared to the 7-day average. This is typically a precursor signal to price action and suggests informed positioning.`, confidence: 'high', sourceBasis: 'Volume data', metric: 'volume_72h_vs_7d', value: `+240%` },
    { id: generateId(), type: 'opportunity', title: 'Undervalued vs activity', description: 'Market cap to on-chain activity ratio is below historical average for comparable protocols, suggesting the market has not yet priced in current engagement levels.', confidence: 'medium', sourceBasis: 'MC/activity ratio' },
    { id: generateId(), type: 'risk', title: `Top 10 wallets hold ${concentration}%`, description: `Wallet concentration risk is moderate. The top 10 addresses control ${concentration}% of circulating supply. A coordinated sell from any of these would amplify volatility.`, confidence: 'high', sourceBasis: 'Holder distribution', metric: 'top10_concentration', value: `${concentration}%` },
    { id: generateId(), type: 'caution', title: 'Thin liquidity depth', description: 'Order book depth within 2% of market price is relatively thin, which could amplify volatility in either direction during periods of high activity.', confidence: 'medium', sourceBasis: 'Liquidity analysis' },
    { id: generateId(), type: 'neutral', title: 'Steady dev activity', description: 'GitHub commit frequency has remained consistent at 15–20 commits/week over the past 4 weeks, indicating active development without a recent surge or slowdown.', confidence: 'medium', sourceBasis: 'Development metrics' },
  ];

  const narrativeAngles: NarrativeAngle[] = [
    { id: generateId(), angle: 'Underdog accumulation setup', description: `${name} is accumulating holders quietly while broader market attention is elsewhere — classic pre-move setup`, strength: 'strong' },
    { id: generateId(), angle: 'Volume leads price thesis', description: 'On-chain volume is running hot while price remains suppressed — historically this pattern precedes a repricing event', strength: 'moderate' },
    { id: generateId(), angle: 'Organic growth story', description: 'Holder growth is organic and consistent rather than spike-driven, which is associated with durable community growth', strength: 'moderate' },
    { id: generateId(), angle: 'Risk/reward asymmetry', description: `With concentration risk acknowledged, the data still presents a potentially asymmetric opportunity for informed investors`, strength: 'weak' },
  ];

  const sourceTraces: SourceTrace[] = [
    { id: generateId(), source: 'DefiLlama', metric: 'TVL', value: `$${(40 + seed).toFixed(1)}M`, timestamp: Date.now(), confidence: 'high' },
    { id: generateId(), source: 'Demo Mode', metric: 'Holders', value: holderCount, timestamp: Date.now(), confidence: 'low', notes: 'Simulated — configure Birdeye for live data' },
    { id: generateId(), source: 'Demo Mode', metric: 'Volume 24h', value: `$${(vol24h / 1e6).toFixed(1)}M`, timestamp: Date.now(), confidence: 'low', notes: 'Simulated — configure integrations for live data' },
  ];

  return {
    id: generateId(),
    entityType: entityType as any,
    chain: entityType === 'protocol' ? 'ethereum' : 'solana',
    name: name.charAt(0).toUpperCase() + name.slice(1),
    symbol: name.slice(0, 4).toUpperCase(),
    address: entityType === 'token' ? '0x1f98...F984' : undefined,
    metrics: {
      holders: holderCount,
      holders_24h_change: 2.4,
      holders_30d_change: holderChange,
      volume_24h: vol24h,
      volume_7d: vol24h * 6.8,
      tx_count_24h: 1240 + seed * 5,
      price: 2.34 + seed * 0.1,
      price_change_24h: 5.7,
      price_change_7d: 12.3,
      market_cap: 234000000 + seed * 1000000,
      fdv: 450000000,
      tvl: (40 + seed) * 1000000,
      fees_24h: 128000,
      revenue_24h: 38400,
      top10_concentration: concentration,
      liquidity_depth_2pct: 1200000,
      dev_commits_weekly: 18,
    },
    charts,
    insights,
    narrativeAngles,
    opportunities: [
      `Market cap vs on-chain activity ratio is below historical average — potential repricing catalyst if trend holds`,
      `Holder growth is outpacing comparable protocols in the same category`,
      `Volume/liquidity ratio suggests pre-move accumulation pattern`,
    ],
    risks: [
      `Top ${concentration}% supply concentration in 10 wallets creates reflexive sell-pressure risk`,
      `Liquidity depth within 2% of market price is thin — amplifies volatility in both directions`,
      `Demo mode data — all metrics are simulated, not real on-chain data`,
    ],
    missingData: [
      'Real-time holder data (requires Birdeye/Helius key)',
      'Wallet age distribution (requires Alchemy key)',
      'Historical fee/revenue data (requires DefiLlama)',
    ],
    holderTrend: 'accelerating',
    volumeTrend: 'spiking',
    priceTrend: 'ranging',
    concentration: concentration > 45 ? 'high' : 'medium',
    confidenceNote: 'Low confidence — running in demo mode with simulated data. Configure integrations for high-confidence analysis.',
    sourceTraces,
    timestamp: Date.now(),
    providers: ['Demo Mode'],
    partial: false,
    isFallback: true,
  };
}
