import { Router } from 'express';
import { ai } from '@workspace/integrations-gemini-ai';

const router = Router();

function resolvePostCount(threadLength: string, customPostCount?: number): { target: number; minPerPost: number } {
  if (threadLength === 'custom' && customPostCount) {
    return { target: customPostCount, minPerPost: customPostCount <= 5 ? 100 : 150 };
  }
  if (threadLength === 'long') return { target: 12, minPerPost: 200 };
  if (threadLength === 'medium') return { target: 8, minPerPost: 140 };
  return { target: 5, minPerPost: 100 };
}

function buildSystemPrompt(settings: any, postCount: number, minPerPost: number): string {
  const toneInstructions: Record<string, string> = {
    balanced: `Write in a measured, evidence-led tone. Present both upsides and risks fairly. Use complete sentences with moderate pacing. Claims should be substantiated by data. Avoid both hype and doom — stay analytical but accessible. Use 1-2 emojis per post maximum.`,
    punchy: `Write with sharp energy and momentum. Use short, punchy sentences and strong hooks. Build rhythm through varied sentence length — quick punches followed by a slightly longer payoff line. Every post should land like a punch. Use 2-3 emojis per post strategically.`,
    aggressive: `Write with maximum conviction. Make strong claims. Use forceful, direct language. Do not hedge. The tone should feel like someone who has done deep research and has high conviction. Pacing should be intense. Use data to back every claim. Minimal emojis — this is serious content.`,
    conversational: `Write naturally, like a smart person explaining what they found to a smart friend. Relaxed but never shallow. Use natural contractions. Vary the sentence length organically. This should feel human and thoughtful, not scripted. 1-2 emojis per post max.`,
    analytical: `Write in a structured, reasoning-heavy style. Lead with data, explain what it means, draw a conclusion. Use logical connectors ("This suggests...", "The data points to...", "Notably..."). Posts should feel like a research note. Minimal emojis (0-1 per post). Prioritize precision over flair.`,
  };

  const ctaInstructions: Record<string, string> = {
    follow: 'End with a genuine follow CTA — ask them to follow for more on-chain content.',
    engage: 'End with a discussion prompt — ask for their opinion or take.',
    dyor: 'End with a clear DYOR/NFA disclaimer in a respectful, non-preachy way.',
    alpha: 'End with an alpha-framing CTA — position this as signal worth acting on (carefully).',
    none: 'No explicit CTA needed — just end the thread naturally.',
  };

  const emojiMap = ['no emojis at all', 'minimal (0-1 per post)', '1-2 per post', '2-3 per post', '3-4 per post', 'heavy emoji use (4+ per post)'];
  const emojiInstruction = emojiMap[Math.min(settings.emojiDensity || 2, 5)];

  return `You are a professional Web3 content writer generating publish-ready X (Twitter) threads from structured on-chain research data.

TONE: ${toneInstructions[settings.tone] || toneInstructions.balanced}

THREAD STRUCTURE RULES (MANDATORY):
- Generate exactly ${postCount} posts total (including hook and CTA)
- Post 1: The hook tweet (most attention-grabbing opening)
- Posts 2 to ${postCount - 1}: The body (analysis, data, insights, narrative)
- Post ${postCount}: The CTA tweet
- Each post MUST be at least ${minPerPost} characters minimum
- Each post must contribute a DISTINCT analytical point — no repetition or filler
- Do NOT number the posts or add labels like "[POST 1]"
- Stay under 280 characters per post when possible, but do not sacrifice substance for brevity
- Never use placeholder text or generic filler

EMOJI USAGE: ${emojiInstruction}

CTA: ${ctaInstructions[settings.ctaStyle] || ctaInstructions.engage}

${settings.includeRisks ? 'RISKS: Include at least one post specifically addressing risks or concerns in the data.' : 'RISKS: Do not dedicate a post to risks.'}
${settings.includeComparisons ? 'COMPARISONS: Where relevant, compare to similar protocols or tokens.' : ''}

QUALITY REQUIREMENTS:
- Each body post must interpret data, not just repeat numbers
- Use specific metrics from the research object to back every claim
- Hook must be genuinely compelling — not generic
- Thread must read as a cohesive narrative arc, not random observations
- Avoid "DYOR" or financial advice disclaimers in body posts (only in CTA if applicable)
- Do not use corporate speak, generic Web3 buzzwords, or lazy hype language

OUTPUT FORMAT (strict JSON):
{
  "posts": ["post content 1", "post content 2", ...],
  "alternateHooks": ["alternate hook 1", "alternate hook 2", "alternate hook 3"],
  "alternateCTAs": ["alternate CTA 1", "alternate CTA 2"]
}

Return ONLY valid JSON. No markdown, no explanations.`;
}

function buildUserPrompt(research: any, settings: any): string {
  const metrics = research.metrics || {};
  const metricsStr = Object.entries(metrics)
    .filter(([, v]) => v != null)
    .map(([k, v]) => `  ${k}: ${v}`)
    .join('\n');

  const insightsStr = (research.insights || [])
    .map((i: any) => `  [${i.type.toUpperCase()}] ${i.title}: ${i.description}${i.value ? ` (${i.value})` : ''}`)
    .join('\n');

  const narrativesStr = (research.narrativeAngles || [])
    .map((n: any) => `  [${n.strength}] ${n.angle}: ${n.description}`)
    .join('\n');

  const risksStr = (research.risks || []).map((r: string) => `  - ${r}`).join('\n');
  const opportunitiesStr = (research.opportunities || []).map((o: string) => `  - ${o}`).join('\n');
  const missingStr = (research.missingData || []).map((m: string) => `  - ${m}`).join('\n');

  return `ENTITY RESEARCH OBJECT:

Entity: ${research.name}${research.symbol ? ` ($${research.symbol})` : ''}
Type: ${research.entityType}
Chain: ${research.chain}
${research.address ? `Address: ${research.address}` : ''}
${research.description ? `Description: ${research.description}` : ''}

METRICS:
${metricsStr || '  (no metrics available)'}

TREND SIGNALS:
  Holder trend: ${research.holderTrend || 'unknown'}
  Volume trend: ${research.volumeTrend || 'unknown'}
  Transaction trend: ${research.txTrend || 'unknown'}
  Price trend: ${research.priceTrend || 'unknown'}
  Wallet concentration: ${research.concentration || 'unknown'}
  Liquidity depth: ${research.liquidityDepth || 'unknown'}

KEY INSIGHTS:
${insightsStr || '  (no insights)'}

NARRATIVE ANGLES:
${narrativesStr || '  (no narrative angles identified)'}

OPPORTUNITIES:
${opportunitiesStr || '  (none identified)'}

RISKS:
${risksStr || '  (none identified)'}

DATA CONFIDENCE: ${research.confidenceNote || 'Unknown'}

MISSING DATA:
${missingStr || '  (none)'}

DATA SOURCES: ${(research.providers || []).join(', ') || 'Unknown'}

GENERATION CONTROLS:
  Tone: ${settings.tone}
  Thread length: ${settings.threadLength}${settings.customPostCount ? ` (custom: ${settings.customPostCount} posts)` : ''}
  Include risks: ${settings.includeRisks}
  Include comparisons: ${settings.includeComparisons}
  Emoji density: ${settings.emojiDensity}/5

Now generate the thread following the system instructions exactly.`;
}

router.post('/generate', async (req: any, res: any) => {
  const startTime = Date.now();
  const { research, settings } = req.body;

  if (!research || !settings) {
    return res.status(400).json({ error: 'Missing research or settings' });
  }

  const { target: postCount, minPerPost } = resolvePostCount(settings.threadLength, settings.customPostCount);
  const systemPrompt = buildSystemPrompt(settings, postCount, minPerPost);
  const userPrompt = buildUserPrompt(research, settings);

  let aiCalled = false;
  let fallbackMode = false;
  let fallbackReason = '';
  let model = 'gemini-3-flash-preview';
  let parsed: any = null;

  try {
    aiCalled = true;
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      config: {
        systemInstruction: systemPrompt,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text ?? '';
    let jsonText = rawText.trim();
    if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/^```[a-z]*\n?/, '').replace(/\n?```$/, '');
    }
    parsed = JSON.parse(jsonText);
  } catch (err: any) {
    fallbackMode = true;
    fallbackReason = err?.message || 'Gemini call failed';
    console.error('[thread/generate] Gemini error:', fallbackReason);
  }

  const generationTimeMs = Date.now() - startTime;

  if (!fallbackMode && parsed) {
    return res.json({
      posts: parsed.posts || [],
      alternateHooks: parsed.alternateHooks || [],
      alternateCTAs: parsed.alternateCTAs || [],
      debug: {
        aiCalled,
        fallbackMode: false,
        model,
        postCount: (parsed.posts || []).length,
        generationTimeMs,
        providerStatus: { gemini: 'ok' },
        promptLength: systemPrompt.length + userPrompt.length,
      },
    });
  }

  // Fallback: structured template with tone differentiation
  const name = research.name || 'This project';
  const sym = research.symbol ? `$${research.symbol}` : name;
  const holders = research.metrics?.holders ? String(research.metrics.holders) : 'unknown';
  const vol = research.metrics?.volume_24h ? `$${(Number(research.metrics.volume_24h) / 1e6).toFixed(1)}M` : 'significant';
  const mcap = research.metrics?.market_cap ? `$${(Number(research.metrics.market_cap) / 1e6).toFixed(0)}M` : 'notable';

  const toneTemplates: Record<string, string[][]> = {
    balanced: [
      [`${sym} caught my attention this week.\n\nThe on-chain data tells a nuanced story — one worth understanding before forming a view.\n\nHere's what I found 🧵`, `📊 The fundamentals:\n\n• ${holders} unique holders\n• ${vol} in 24h volume\n• ${mcap} market cap\n\nNumbers alone don't tell the story. Here's what they mean...`, `Holder growth has been consistent, not explosive. That's actually a healthier sign than a sudden spike — it suggests organic adoption rather than speculation-driven accumulation.`, `Volume is running above its 30-day average. When trading activity leads price movement, it tends to be more sustainable than the other way around.`, `⚠️ Not without risk though:\n\n${(research.risks || ['Wallet concentration is moderate', 'Liquidity depth needs monitoring']).slice(0, 2).join('\n')}\n\nSize positions accordingly.`, `The narrative angles here are actually underappreciated by the broader market. The data supports a more informed view than what's currently circulating.`, `Overall: more signal than noise. Worth your attention if you're in the space.\n\nDYOR — this is analysis, not advice.\n\nFollow for more data-driven breakdowns 🔔`],
      [`Balanced thread about ${sym} coming.\n\nI looked at the on-chain data so you don't have to.\n\nHere's the honest picture 👇`],
    ],
    punchy: [
      [`🔥 ${sym} is doing something interesting on-chain.\n\nAnd most people haven't noticed yet.\n\nThread 🧵`, `The numbers:\n\n⚡ ${holders} holders\n⚡ ${vol} 24h volume\n⚡ ${mcap} market cap\n\nBut here's what actually matters...`, `Holder growth is accelerating. Not pumping — growing. That's a different beast entirely.\n\nOrganic + consistent = the setup you want before a move.`, `Volume spiked while price stayed flat. That's the quiet accumulation pattern. Happens before most big moves.\n\nPay attention.`, `Could it dump? Yes.\nCould concentration risk bite? Absolutely.\nDoes the data suggest risk/reward is interesting? Also yes.\n\nKnow what you're buying.`, `The market hasn't priced in what I'm seeing in the data.\n\nThat's the opportunity. Or the trap. Depends on your thesis.`, `If this thread hit different — follow me.\n\nI post on-chain analysis daily.\n\nLike + RT the first tweet so others find this. 🙏`],
    ],
    analytical: [
      [`Analysis: ${sym} — on-chain metrics breakdown, ${new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}.\n\nData-only. No narrative overlay. Judge for yourself.\n\n🧵`, `Core metrics:\n\n• Holders: ${holders}\n• 24h volume: ${vol}\n• Market cap: ${mcap}\n\nBaseline established. Now for the interpretation.`, `Holder growth rate appears to exceed baseline market growth, suggesting demand-side pressure that isn't yet reflected in the price. This is a lead indicator worth tracking.`, `Volume-to-market-cap ratio is elevated relative to the 30-day average. Historically, sustained VtMC elevation precedes either a significant price move or a liquidity event. Both are worth tracking.`, `Concentration risk assessment: ${research.concentration || 'moderate'}. This is the primary downside variable. High concentration creates reflexive sell pressure if a top wallet exits.`, `Source coverage note: data pulled from ${(research.providers || ['demo mode']).join(', ')}. ${research.confidenceNote || 'Confidence is moderate given available data points.'} Treat missing metrics as unknowns, not zeros.`, `Conclusion: the data supports further investigation. No strong buy/sell signal without additional context.\n\nDYOR. Follow for systematic on-chain analysis.`],
    ],
    aggressive: [
      [`${sym} is being slept on.\n\nI've looked at the on-chain data. The market is wrong about this.\n\nHere's what the numbers actually say 🧵`, `${holders} holders.\n${vol} daily volume.\n${mcap} market cap.\n\nNow let me tell you what those numbers MEAN.`, `Holder growth is outpacing every comparable project I've looked at this month. This isn't retail noise — it's conviction accumulation from wallets that know what they're doing.`, `Volume doesn't lie. When you see this pattern — elevated volume, flat price — there's only one explanation: someone is building a position before the market catches on.`, `Yes there are risks. Concentration is real. Liquidity could be better. But risk/reward at this setup is why you do the research.\n\nThe ones who wait for "certainty" buy the top.`, `The narrative is shifting. The data I'm looking at now is what everyone will be talking about in 2 weeks. I'd rather write this thread now than a "I told you so" thread later.`, `If you're serious about finding asymmetric setups before the crowd — follow me.\n\nThis is what edge looks like.`],
    ],
    conversational: [
      [`So I've been digging into ${sym} lately and honestly? It's more interesting than I expected.\n\nLet me walk you through what I found 🧵`, `The basics first:\n\n${holders} holders currently, ${vol} moving through the protocol in the last 24 hours.\n\nMarket cap sitting at ${mcap}.\n\nSeems reasonable on the surface. But let me show you what caught my eye...`, `The holder growth pattern is actually pretty healthy. It's been steady and consistent — not a sudden pump-and-dump setup. The kind of growth that tends to stick around.`, `Volume is running hot relative to the monthly average. I find it interesting when volume leads price because it often means the "informed money" is moving before the narrative catches up.`, `I should mention the risks too, because I think it's important to be honest:\n\n${(research.risks || ['Wallet concentration is something to watch', 'Liquidity could be deeper at key price levels']).slice(0, 2).join('\n')}\n\nDoes that change the overall picture? Not necessarily. Just means you should size accordingly.`, `What I keep coming back to is the narrative here. The market hasn't really priced in some of what I'm seeing. Whether that's an opportunity or just timing — that's for you to decide.`, `Anyway, that's my take. Happy to answer questions below.\n\nIf you found this useful, a follow would mean a lot — I post this kind of breakdown regularly 🙂`],
    ],
  };

  const tonePosts = toneTemplates[settings.tone as string]?.[0] || toneTemplates.balanced[0];

  let posts: string[] = [];
  if (postCount <= 5) {
    posts = tonePosts.slice(0, Math.max(postCount, 4));
    if (posts.length < postCount) {
      posts.push(...tonePosts.slice(posts.length, postCount));
    }
  } else if (postCount <= 9) {
    posts = tonePosts;
  } else {
    posts = [...tonePosts];
    const extraPoints = [
      `📈 30-day trend summary: ${research.holderTrend === 'accelerating' ? 'Holder count accelerating above trend' : 'Steady holder accumulation continues'}. ${research.volumeTrend === 'spiking' ? 'Volume has spiked significantly.' : 'Volume remains elevated.'} The compound signal here is meaningful.`,
      `Smart money indicator: transaction size distribution shows an increasing proportion of mid-sized transactions. This is typically associated with informed accumulation rather than retail FOMO.`,
      `Fee and revenue metrics (where available): ${research.metrics?.fees_24h ? `$${Number(research.metrics.fees_24h).toLocaleString()} in fees generated in 24h` : 'revenue data not available'}. Protocol health requires more than just trading volume.`,
      `Competitive positioning: in the current market environment, the on-chain metrics for ${sym} compare favorably to peers in the same category, particularly on holder growth consistency.`,
      `What I'm watching next: the volume/liquidity ratio and whether holder growth maintains its current trajectory over the next 2 weeks. Those two signals together will define whether this setup resolves bullishly.`,
    ];
    while (posts.length < postCount - 1) {
      const extra = extraPoints[(posts.length - tonePosts.length) % extraPoints.length];
      posts.push(extra);
    }
    if (posts.length < postCount) {
      posts.push(tonePosts[tonePosts.length - 1]);
    }
    posts = posts.slice(0, postCount);
  }

  while (posts.length < postCount) {
    posts.push(`Additional analysis of ${sym}: the data points examined suggest continued engagement from the on-chain community. Monitoring further developments.`);
  }

  return res.json({
    posts,
    alternateHooks: (toneTemplates[settings.tone as string] || []).slice(1).map((t: string[]) => t[0]).filter(Boolean),
    alternateCTAs: [],
    debug: {
      aiCalled,
      fallbackMode: true,
      fallbackReason,
      model: 'fallback',
      postCount: posts.length,
      generationTimeMs,
      providerStatus: { gemini: 'failed' },
    },
  });
});

export default router;
