import type { Chain, ToneType, PresetMode, CTAStyle, UserPreset } from '@/types';

export const SUPPORTED_CHAINS: { value: Chain; label: string }[] = [
  { value: 'ethereum', label: 'Ethereum' },
  { value: 'solana', label: 'Solana' },
  { value: 'polygon', label: 'Polygon' },
  { value: 'arbitrum', label: 'Arbitrum' },
  { value: 'base', label: 'Base' },
  { value: 'optimism', label: 'Optimism' },
  { value: 'avalanche', label: 'Avalanche' },
  { value: 'bsc', label: 'BSC' },
];

export const TONES: { value: ToneType; label: string; desc: string }[] = [
  { value: 'punchy', label: 'Punchy', desc: 'Short, impactful, high-energy' },
  { value: 'balanced', label: 'Balanced', desc: 'Mix of data and narrative' },
  { value: 'analytical', label: 'Analytical', desc: 'Data-driven, precise' },
  { value: 'aggressive', label: 'Aggressive', desc: 'Alpha-call style, bold claims' },
  { value: 'conversational', label: 'Conversational', desc: 'Casual, relatable' },
];

export const PRESET_MODES: { value: PresetMode; label: string; desc: string }[] = [
  { value: 'ambassador', label: 'Ambassador', desc: 'Promote with conviction' },
  { value: 'research', label: 'Research', desc: 'Deep analysis focus' },
  { value: 'builder', label: 'Builder', desc: 'Technical & constructive' },
  { value: 'hype', label: 'Hype', desc: 'Maximum excitement' },
  { value: 'balanced', label: 'Balanced', desc: 'Neutral and informative' },
];

export const CTA_STYLES: { value: CTAStyle; label: string }[] = [
  { value: 'follow', label: 'Follow for more' },
  { value: 'engage', label: 'Engage & discuss' },
  { value: 'dyor', label: 'DYOR reminder' },
  { value: 'alpha', label: 'Alpha call' },
  { value: 'none', label: 'No CTA' },
];

export const X_POST_LIMIT = 280;

export const DEFAULT_PRESETS: UserPreset[] = [
  {
    id: 'preset-ambassador', name: 'Ambassador', mode: 'ambassador',
    hookIntensity: 4, emojiDensity: 3, ctaStyle: 'follow', lineBreakStyle: 'spacious',
    punchiness: 4, riskAppetite: 2, shortSentenceBias: true, casualVsAnalytical: 2,
    isDefault: true, createdAt: Date.now(),
  },
  {
    id: 'preset-research', name: 'Research', mode: 'research',
    hookIntensity: 2, emojiDensity: 1, ctaStyle: 'dyor', lineBreakStyle: 'normal',
    punchiness: 2, riskAppetite: 4, shortSentenceBias: false, casualVsAnalytical: 5,
    isDefault: true, createdAt: Date.now(),
  },
  {
    id: 'preset-builder', name: 'Builder', mode: 'builder',
    hookIntensity: 3, emojiDensity: 1, ctaStyle: 'engage', lineBreakStyle: 'normal',
    punchiness: 3, riskAppetite: 3, shortSentenceBias: false, casualVsAnalytical: 4,
    isDefault: true, createdAt: Date.now(),
  },
  {
    id: 'preset-hype', name: 'Hype', mode: 'hype',
    hookIntensity: 5, emojiDensity: 5, ctaStyle: 'alpha', lineBreakStyle: 'spacious',
    punchiness: 5, riskAppetite: 1, shortSentenceBias: true, casualVsAnalytical: 1,
    isDefault: true, createdAt: Date.now(),
  },
  {
    id: 'preset-balanced', name: 'Balanced', mode: 'balanced',
    hookIntensity: 3, emojiDensity: 2, ctaStyle: 'engage', lineBreakStyle: 'normal',
    punchiness: 3, riskAppetite: 3, shortSentenceBias: false, casualVsAnalytical: 3,
    isDefault: true, createdAt: Date.now(),
  },
];

export const INTEGRATIONS = [
  { id: 'birdeye', name: 'Birdeye', provider: 'birdeye', description: 'Token data, holders, price for Solana & EVM', envKey: 'BIRDEYE_API_KEY' },
  { id: 'helius', name: 'Helius', provider: 'helius', description: 'Solana token, wallet, and transaction data', envKey: 'HELIUS_API_KEY' },
  { id: 'alchemy', name: 'Alchemy', provider: 'alchemy', description: 'EVM wallet, token, transfer data', envKey: 'ALCHEMY_API_KEY' },
  { id: 'defillama', name: 'DefiLlama', provider: 'defillama', description: 'Protocol TVL, fees, revenue metrics (free)', envKey: '' },
  { id: 'dune', name: 'Dune Analytics', provider: 'dune', description: 'Custom on-chain analytics queries', envKey: 'DUNE_API_KEY' },
  { id: 'ai', name: 'AI Provider', provider: 'openai', description: 'LLM for thread generation (OpenAI/Anthropic)', envKey: 'AI_API_KEY' },
];
