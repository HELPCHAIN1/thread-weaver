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
  const volChange = Math.round(200 + seed * 10);
  const concentration = Math.round(35 + (seed % 20));

  const insights: InsightBlock[] = [
    { id: generateId(), type: 'growth', title: 'Accelerating holder growth', description: `${name} has seen a ${holderChange}% increase in unique holders over the past 30 days, indicating strong organic adoption.`, confidence: 'high', sourceBasis: 'Holder count trend', metric: 'holders_30d_change', value: `+${holderChange}%` },
    { id: generateId(), type: 'signal', title: 'Volume spike detected', description: `Trading volume surged ${volChange}% in the last 72 hours compared to the 7-day average, suggesting heightened market interest.`, confidence: 'high', sourceBasis: 'Volume data', metric: 'volume_72h_vs_7d', value: `+${volChange}%` },
    { id: generateId(), type: 'opportunity', title: 'Undervalued relative to activity', description: 'On-chain activity metrics suggest the current market cap may not fully reflect user engagement levels.', confidence: 'medium', sourceBasis: 'MC vs activity ratio' },
    { id: generateId(), type: 'risk', title: `Top 10 wallets hold ${concentration}%`, description: `Concentration risk is moderate. The top 10 wallets control ${concentration}% of circulating supply.`, confidence: 'high', sourceBasis: 'Holder distribution', metric: 'top10_concentration', value: `${concentration}%` },
    { id: generateId(), type: 'caution', title: 'Low liquidity depth', description: 'Order book depth within 2% of market price is relatively thin, which could amplify volatility in either direction.', confidence: 'medium', sourceBasis: 'Liquidity analysis' },
    { id: generateId(), type: 'neutral', title: 'Consistent developer activity', description: 'GitHub commits have remained steady with 15–20 commits/week over the past month.', confidence: 'medium', sourceBasis: 'Development metrics' },
  ];

  const sourceTraces: SourceTrace[] = [
    { id: generateId(), source: 'DefiLlama', metric: 'TVL', value: `$${(40 + seed).toFixed(1)}M`, timestamp: Date.now(), confidence: 'high' },
    { id: generateId(), source: 'Birdeye', metric: 'Holders', value: holderBase + 4800, timestamp: Date.now(), confidence: 'high' },
    { id: generateId(), source: 'Demo Mode', metric: 'Volume 24h', value: `$${(volBase / 1e6).toFixed(1)}M`, timestamp: Date.now(), confidence: 'low', notes: 'Simulated — configure integrations for live data' },
  ];

  const holderCount = holderBase + 4800;
  const vol24h = volBase + 900000;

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

  const toneHooks: Record<string, { id: string; content: string }[]> = {
    punchy: [
      { id: generateId(), content: `🧵 ${name} just quietly crossed a milestone most people missed.\n\nHere's what the on-chain data actually shows 👇` },
      { id: generateId(), content: `Everyone's sleeping on ${name}.\n\nI dug into the data. Here's what I found.\n\nThread 🧵` },
      { id: generateId(), content: `The ${name} chart isn't telling the full story.\n\nOn-chain metrics paint a very different picture.\n\nLet me break it down ⬇️` },
    ],
    analytical: [
      { id: generateId(), content: `Analysis: ${name} — a data-driven breakdown of current on-chain metrics.\n\nKey observations below 🧵` },
      { id: generateId(), content: `I ran a full on-chain review of ${name}.\n\nHere's what the metrics actually say — no narratives, just data 🧵` },
      { id: generateId(), content: `${name} on-chain report — 30-day holder trends, volume analysis, and risk factors.\n\nFull thread 👇` },
    ],
    conversational: [
      { id: generateId(), content: `Been spending time looking at ${name} lately and wanted to share what I found.\n\nSome interesting patterns in the data 👇` },
      { id: generateId(), content: `So I was digging into ${name} this morning and noticed something worth talking about...\n\nThread 🧵` },
      { id: generateId(), content: `Quick thread on ${name} — some things that caught my eye in the on-chain data this week.` },
    ],
  };

  const hooks = (toneHooks[tone] || toneHooks['punchy']).map(h => ({ ...h, id: generateId() }));

  const ctas = [
    { id: generateId(), content: `If this was useful, follow me for more on-chain breakdowns.\n\nLike & RT the first tweet to help others find this thread. 🙏` },
    { id: generateId(), content: `DYOR — this is analysis, not financial advice.\n\nBut the data doesn't lie.\n\nFollow for more alpha threads. 🔔` },
    { id: generateId(), content: `What do you think — bullish or bearish on ${name}?\n\nDrop your take below 👇\n\nFollow for daily on-chain analysis.` },
  ];

  const holderCount = (snapshot.metrics.holders as number) || 16800;
  const vol24h = (snapshot.metrics.volume_24h as number) || 8400000;
  const price = (snapshot.metrics.price as number) || 2.34;
  const priceChange = (snapshot.metrics.price_change_24h as number) || 5.7;
  const mcap = (snapshot.metrics.market_cap as number) || 234000000;
  const concentration = (snapshot.metrics.top10_concentration as number) || 42;

  const posts = [
    {
      id: generateId(),
      content: hooks[0].content,
      charCount: hooks[0].content.length,
      isHook: true,
      isCTA: false,
    },
    {
      id: generateId(),
      content: `📊 Key metrics:\n\n• Holders: ${(holderCount / 1000).toFixed(1)}K (+2.4% 24h)\n• Volume: $${(vol24h / 1e6).toFixed(1)}M (24h)\n• Price: $${price.toFixed(2)} (+${priceChange.toFixed(1)}%)\n• Market Cap: $${(mcap / 1e6).toFixed(0)}M\n\nBut the numbers alone don't tell the full story...`,
      charCount: 0,
      isHook: false,
      isCTA: false,
    },
    {
      id: generateId(),
      content: `🔍 What caught my attention:\n\nHolder growth is accelerating — up ${snapshot.insights[0]?.value || '38%'} in 30 days.\n\nThis isn't whale accumulation. Small wallets are growing fastest.\n\nThat's organic adoption, not speculation.`,
      charCount: 0,
      isHook: false,
      isCTA: false,
    },
    {
      id: generateId(),
      content: `📈 Volume tells a similar story.\n\n72-hour volume is ${snapshot.insights[1]?.value || '240%'} above the 7-day average.\n\nWhen on-chain activity leads price action, that's usually a signal worth watching.`,
      charCount: 0,
      isHook: false,
      isCTA: false,
    },
    {
      id: generateId(),
      content: `⚠️ Risks to watch:\n\n• Top 10 wallets hold ${concentration}% of supply\n• Liquidity depth is relatively thin\n• High volatility potential in both directions\n\nAlways size positions accordingly. Not financial advice.`,
      charCount: 0,
      isHook: false,
      isCTA: false,
    },
    {
      id: generateId(),
      content: ctas[0].content,
      charCount: ctas[0].content.length,
      isHook: false,
      isCTA: true,
    },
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
