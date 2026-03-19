import { z } from 'zod';

// Entity types
export type EntityType = 'token' | 'wallet' | 'protocol' | 'xHandle';
export type Chain = 'ethereum' | 'solana' | 'polygon' | 'arbitrum' | 'base' | 'optimism' | 'avalanche' | 'bsc' | 'unknown';
export type GenerationPhase = 'idle' | 'parsing' | 'fetching' | 'normalizing' | 'analyzing' | 'charting' | 'writing' | 'success' | 'failed';
export type ToneType = 'punchy' | 'balanced' | 'analytical' | 'aggressive' | 'conversational';
export type PresetMode = 'ambassador' | 'research' | 'builder' | 'hype' | 'balanced';
export type CTAStyle = 'follow' | 'engage' | 'dyor' | 'alpha' | 'none';
export type IntegrationStatus = 'configured' | 'missing' | 'error' | 'testing';

export const EntityTypeSchema = z.enum(['token', 'wallet', 'protocol', 'xHandle']);
export const ChainSchema = z.enum(['ethereum', 'solana', 'polygon', 'arbitrum', 'base', 'optimism', 'avalanche', 'bsc', 'unknown']);

export const SourceTraceSchema = z.object({
  id: z.string(),
  source: z.string(),
  metric: z.string(),
  value: z.union([z.string(), z.number()]),
  timestamp: z.number(),
  confidence: z.enum(['high', 'medium', 'low']),
  notes: z.string().optional(),
});

export const ChartSeriesSchema = z.object({
  label: z.string(),
  data: z.array(z.object({ x: z.union([z.string(), z.number()]), y: z.number() })),
  color: z.string().optional(),
  type: z.enum(['line', 'bar', 'area']).default('line'),
});

export const InsightBlockSchema = z.object({
  id: z.string(),
  type: z.enum(['growth', 'risk', 'opportunity', 'signal', 'caution', 'neutral']),
  title: z.string(),
  description: z.string(),
  confidence: z.enum(['high', 'medium', 'low']),
  sourceBasis: z.string().optional(),
  metric: z.string().optional(),
  value: z.union([z.string(), z.number()]).optional(),
});

export const EntitySnapshotSchema = z.object({
  id: z.string(),
  entityType: EntityTypeSchema,
  chain: ChainSchema,
  name: z.string(),
  symbol: z.string().optional(),
  address: z.string().optional(),
  metrics: z.record(z.union([z.string(), z.number(), z.null()])),
  charts: z.array(ChartSeriesSchema),
  insights: z.array(InsightBlockSchema),
  sourceTraces: z.array(SourceTraceSchema),
  timestamp: z.number(),
  providers: z.array(z.string()),
  partial: z.boolean().default(false),
});

export const ThreadPostSchema = z.object({
  id: z.string(),
  content: z.string(),
  charCount: z.number(),
  isHook: z.boolean().default(false),
  isCTA: z.boolean().default(false),
});

export const ThreadDraftSchema = z.object({
  id: z.string(),
  entitySnapshotId: z.string(),
  tone: z.enum(['punchy', 'balanced', 'analytical', 'aggressive', 'conversational']),
  posts: z.array(ThreadPostSchema),
  hooks: z.array(z.object({ id: z.string(), content: z.string() })),
  ctas: z.array(z.object({ id: z.string(), content: z.string() })),
  createdAt: z.number(),
  presetUsed: z.string().optional(),
});

export const UserPresetSchema = z.object({
  id: z.string(),
  name: z.string(),
  mode: z.enum(['ambassador', 'research', 'builder', 'hype', 'balanced']),
  hookIntensity: z.number().min(1).max(5),
  emojiDensity: z.number().min(0).max(5),
  ctaStyle: z.enum(['follow', 'engage', 'dyor', 'alpha', 'none']),
  lineBreakStyle: z.enum(['tight', 'normal', 'spacious']),
  punchiness: z.number().min(1).max(5),
  riskAppetite: z.number().min(1).max(5),
  shortSentenceBias: z.boolean(),
  casualVsAnalytical: z.number().min(1).max(5), // 1=casual, 5=analytical
  isDefault: z.boolean().default(false),
  createdAt: z.number(),
});

export const GenerationSettingsSchema = z.object({
  tone: z.enum(['punchy', 'balanced', 'analytical', 'aggressive', 'conversational']),
  threadLength: z.enum(['short', 'medium', 'long']),
  emojiDensity: z.number().min(0).max(5),
  ctaStyle: z.enum(['follow', 'engage', 'dyor', 'alpha', 'none']),
  includeRisks: z.boolean(),
  includeComparisons: z.boolean(),
  includeSourceTrace: z.boolean(),
  includeChartCaptions: z.boolean(),
  includeAlternateHooks: z.boolean(),
  chainPreference: ChainSchema,
  presetId: z.string().optional(),
});

export const WatchlistItemSchema = z.object({
  id: z.string(),
  input: z.string(),
  entityType: EntityTypeSchema,
  chain: ChainSchema,
  name: z.string(),
  notes: z.string(),
  addedAt: z.number(),
});

export const SavedGenerationSchema = z.object({
  id: z.string(),
  input: z.string(),
  snapshot: EntitySnapshotSchema,
  threads: z.array(ThreadDraftSchema),
  settings: GenerationSettingsSchema,
  createdAt: z.number(),
});

export const IntegrationConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  provider: z.string(),
  status: z.enum(['configured', 'missing', 'error', 'testing']),
  description: z.string(),
  envKey: z.string(),
  lastTested: z.number().optional(),
});

// Inferred types
export type SourceTrace = z.infer<typeof SourceTraceSchema>;
export type ChartSeries = z.infer<typeof ChartSeriesSchema>;
export type InsightBlock = z.infer<typeof InsightBlockSchema>;
export type EntitySnapshot = z.infer<typeof EntitySnapshotSchema>;
export type ThreadPost = z.infer<typeof ThreadPostSchema>;
export type ThreadDraft = z.infer<typeof ThreadDraftSchema>;
export type UserPreset = z.infer<typeof UserPresetSchema>;
export type GenerationSettings = z.infer<typeof GenerationSettingsSchema>;
export type WatchlistItem = z.infer<typeof WatchlistItemSchema>;
export type SavedGeneration = z.infer<typeof SavedGenerationSchema>;
export type IntegrationConfig = z.infer<typeof IntegrationConfigSchema>;
