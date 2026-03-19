import type { EntitySnapshot, ThreadDraft, InsightBlock, ChartSeries, SourceTrace } from '@/types';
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
  pts.forEach((p, i) => { p.y = Math.round(base + growth * i + (Math.random() - 0.5) * noise); });
  return pts;
}

export function generateDemoSnapshot(name: string, entityType: string): EntitySnapshot {
  const holders = trend(12000, 150, 400);
  const volume = trend(2000000, 50000, 800000);
  const txCount = trend(800, 20, 200);
  const price = trend(1.2, 0.03, 0.2);

  const charts: ChartSeries[] = [
    { label: 'Holder Growth', data: holders, type: 'area' },
    { label: 'Daily Volume ($)', data: volume, type: 'bar' },
    { label: 'Transaction Count', data: txCount, type: 'line' },
    { label: 'Price ($)', data: price, type: 'line' },
  ];

  const insights: InsightBlock[] = [
    { id: generateId(), type: 'growth', title: 'Accelerating holder growth', description: `${name} has seen a 38% increase in unique holders over the past 30 days, indicating strong organic adoption.`, confidence: 'high', sourceBasis: 'Holder count trend', metric: 'holders_30d_change', value: '+38%' },
    { id: generateId(), type: 'signal', title: 'Volume spike detected', description: 'Trading volume surged 240% in the last 72 hours compared to the 7-day average, suggesting heightened market interest.', confidence: 'high', sourceBasis: 'Volume data', metric: 'volume_72h_vs_7d', value: '+240%' },
    { id: generateId(), type: 'opportunity', title: 'Undervalued relative to activity', description: 'On-chain activity metrics suggest the current market cap may not fully reflect user engagement levels.', confidence: 'medium', sourceBasis: 'MC vs activity ratio' },
    { id: generateId(), type: 'risk', title: 'Top 10 wallets hold 42%', description: 'Concentration risk is moderate. The top 10 wallets control 42% of circulating supply.', confidence: 'high', sourceBasis: 'Holder distribution', metric: 'top10_concentration', value: '42%' },
    { id: generateId(), type: 'caution', title: 'Low liquidity depth', description: 'Order book depth within 2% of market price is relatively thin, which could amplify volatility.', confidence: 'medium', sourceBasis: 'Liquidity analysis' },
    { id: generateId(), type: 'neutral', title: 'Consistent developer activity', description: 'GitHub commits have remained steady with 15-20 commits/week over the past month.', confidence: 'medium', sourceBasis: 'Development metrics' },
  ];

  const sourceTraces: SourceTrace[] = [
    { id: generateId(), source: 'DefiLlama', metric: 'TVL', value: '$45.2M', timestamp: Date.now(), confidence: 'high' },
    { id: generateId(), source: 'Birdeye', metric: 'Holders', value: 16800, timestamp: Date.now(), confidence: 'high' },
    { id: generateId(), source: 'Demo Mode', metric: 'Volume 24h', value: '$8.4M', timestamp: Date.now(), confidence: 'low', notes: 'Simulated data for demo' },
  ];

  return {
    id: generateId(),
    entityType: entityType as any,
    chain: entityType === 'protocol' ? 'ethereum' : 'solana',
    name: name.charAt(0).toUpperCase() + name.slice(1),
    symbol: name.slice(0, 4).toUpperCase(),
    address: entityType === 'token' ? '0x1f98...F984' : undefined,
    metrics: {
      holders: 16800, holders_24h_change: 2.4, volume_24h: 8400000, volume_7d: 42000000,
      tx_count_24h: 1240, price: 2.34, price_change_24h: 5.7, price_change_7d: 12.3,
      market_cap: 234000000, fdv: 450000000, tvl: 45200000, fees_24h: 128000,
      revenue_24h: 38400, top10_concentration: 42, liquidity_depth_2pct: 1200000,
    },
    charts,
    insights,
    sourceTraces,
    timestamp: Date.now(),
    providers: ['Demo Mode'],
    partial: false,
  };
}

export function generateDemoThread(snapshot: EntitySnapshot, tone: string): ThreadDraft {
  const { name } = snapshot;
  const hooks = [
    { id: generateId(), content: `🧵 ${name} just quietly crossed a milestone most people missed.\n\nHere's what the on-chain data actually shows 👇` },
    { id: generateId(), content: `Everyone's sleeping on ${name}.\n\nI dug into the data and found something interesting.\n\nThread 🧵` },
    { id: generateId(), content: `The ${name} chart isn't telling the full story.\n\nOn-chain metrics paint a very different picture.\n\nLet me break it down ⬇️` },
  ];

  const ctas = [
    { id: generateId(), content: `If this was useful, follow me for more on-chain breakdowns.\n\nLike & RT the first tweet to help others find this thread. 🙏` },
    { id: generateId(), content: `DYOR — this is analysis, not financial advice.\n\nBut the data doesn't lie.\n\nFollow for more alpha threads. 🔔` },
    { id: generateId(), content: `What do you think — bullish or bearish on ${name}?\n\nDrop your take below 👇\n\nFollow for daily on-chain analysis.` },
  ];

  const posts = [
    { id: generateId(), content: hooks[0].content, charCount: hooks[0].content.length, isHook: true, isCTA: false },
    { id: generateId(), content: `📊 Key metrics:\n\n• Holders: 16.8K (+2.4% 24h)\n• Volume: $8.4M (24h)\n• Price: $2.34 (+5.7%)\n• Market Cap: $234M\n\nBut the numbers alone don't tell the story...`, charCount: 0, isHook: false, isCTA: false },
    { id: generateId(), content: `🔍 What caught my attention:\n\nHolder growth is accelerating — up 38% in 30 days.\n\nThis isn't whale accumulation. Small wallets are growing fastest.\n\nThat's organic adoption, not speculation.`, charCount: 0, isHook: false, isCTA: false },
    { id: generateId(), content: `📈 Volume tells a similar story.\n\n72-hour volume is 240% above the 7-day average.\n\nWhen activity leads price, that's usually a signal worth watching.`, charCount: 0, isHook: false, isCTA: false },
    { id: generateId(), content: `⚠️ Risks to watch:\n\n• Top 10 wallets hold 42% of supply\n• Liquidity depth is relatively thin\n• High volatility potential on both sides\n\nAlways size positions accordingly.`, charCount: 0, isHook: false, isCTA: false },
    { id: generateId(), content: ctas[0].content, charCount: ctas[0].content.length, isHook: false, isCTA: true },
  ];
  posts.forEach(p => { p.charCount = p.content.length; });

  return {
    id: generateId(),
    entitySnapshotId: snapshot.id,
    tone: tone as any,
    posts,
    hooks,
    ctas,
    createdAt: Date.now(),
    presetUsed: 'balanced',
  };
}
