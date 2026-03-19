import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  EntitySnapshot, ThreadDraft, ThreadPost, GenerationSettings, GenerationPhase,
  UserPreset, WatchlistItem, SavedGeneration, ToneType, GenerationDebug, NarrativeAngle
} from '@/types';
import { DEFAULT_PRESETS } from '@/lib/constants';
import { generateId } from '@/lib/format';
import { parseInput } from '@/lib/parser';
import { generateDemoSnapshot } from '@/lib/demo-data';

const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, '') || '';
const API_BASE = `${BASE_URL}/api`;

interface AppState {
  mode: 'demo' | 'live';
  setMode: (m: 'demo' | 'live') => void;

  phase: GenerationPhase;
  generationError: string | null;
  currentInput: string;
  currentSnapshot: EntitySnapshot | null;
  currentThreads: ThreadDraft[];
  lastDebug: GenerationDebug | null;
  settings: GenerationSettings;
  setSettings: (s: Partial<GenerationSettings>) => void;
  generate: (input: string) => Promise<void>;
  regenerateThread: (tone: ToneType) => Promise<void>;

  updatePost: (threadId: string, postId: string, content: string) => void;
  addPost: (threadId: string, afterPostId: string) => void;
  removePost: (threadId: string, postId: string) => void;
  swapHook: (threadId: string, hookId: string) => void;
  swapCTA: (threadId: string, ctaId: string) => void;

  history: SavedGeneration[];
  saveGeneration: () => void;
  deleteGeneration: (id: string) => void;
  loadGeneration: (id: string) => void;
  clearHistory: () => void;

  presets: UserPreset[];
  addPreset: (p: Omit<UserPreset, 'id' | 'createdAt'>) => void;
  updatePreset: (id: string, p: Partial<UserPreset>) => void;
  deletePreset: (id: string) => void;
  duplicatePreset: (id: string) => void;

  watchlist: WatchlistItem[];
  addToWatchlist: (item: Omit<WatchlistItem, 'id' | 'addedAt'>) => void;
  removeFromWatchlist: (id: string) => void;
  updateWatchlistNote: (id: string, notes: string) => void;

  integrationKeys: Record<string, string>;
  integrationTestResults: Record<string, 'configured' | 'error'>;
  setIntegrationKey: (provider: string, key: string) => void;
  removeIntegrationKey: (provider: string) => void;
  testIntegration: (provider: string) => Promise<'configured' | 'error'>;
}

async function callGenerateAPI(snapshot: EntitySnapshot, settings: GenerationSettings): Promise<{
  posts: string[];
  alternateHooks: string[];
  alternateCTAs: string[];
  debug: GenerationDebug;
}> {
  const research = {
    entityType: snapshot.entityType,
    chain: snapshot.chain,
    name: snapshot.name,
    symbol: snapshot.symbol,
    address: snapshot.address,
    description: `${snapshot.name} is a ${snapshot.entityType} on ${snapshot.chain}`,
    metrics: snapshot.metrics,
    holderTrend: snapshot.holderTrend,
    volumeTrend: snapshot.volumeTrend,
    txTrend: 'unknown',
    priceTrend: snapshot.priceTrend,
    concentration: snapshot.concentration,
    liquidityDepth: 'moderate',
    insights: snapshot.insights,
    narrativeAngles: snapshot.narrativeAngles || [],
    opportunities: snapshot.opportunities || [],
    risks: snapshot.risks || [],
    missingData: snapshot.missingData || [],
    confidenceNote: snapshot.confidenceNote,
    sourceTraces: snapshot.sourceTraces,
    providers: snapshot.providers,
    isFallback: snapshot.isFallback,
  };

  const response = await fetch(`${API_BASE}/thread/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ research, settings }),
  });

  if (!response.ok) {
    throw new Error(`API error ${response.status}`);
  }

  return response.json();
}

function postsFromStrings(raw: string[], snapshotId: string): ThreadPost[] {
  return raw.map((content, i) => ({
    id: generateId(),
    content,
    charCount: content.length,
    isHook: i === 0,
    isCTA: i === raw.length - 1,
  }));
}

function buildFallbackThread(snapshot: EntitySnapshot, settings: GenerationSettings, raw: string[], hooks: string[], ctas: string[]): ThreadDraft {
  const posts = postsFromStrings(raw, snapshot.id);
  const altHooks = hooks.map(h => ({ id: generateId(), content: h }));
  const altCTAs = ctas.map(c => ({ id: generateId(), content: c }));
  return {
    id: generateId(),
    entitySnapshotId: snapshot.id,
    tone: settings.tone,
    posts,
    hooks: altHooks.length ? altHooks : [{ id: generateId(), content: posts[0]?.content || '' }],
    ctas: altCTAs.length ? altCTAs : [{ id: generateId(), content: posts[posts.length - 1]?.content || '' }],
    createdAt: Date.now(),
    presetUsed: settings.presetId,
    fromAI: false,
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      mode: 'demo',
      setMode: (m) => set({ mode: m }),

      phase: 'idle',
      generationError: null,
      currentInput: '',
      currentSnapshot: null,
      currentThreads: [],
      lastDebug: null,
      settings: {
        tone: 'balanced',
        threadLength: 'medium',
        customPostCount: undefined,
        emojiDensity: 2,
        ctaStyle: 'engage',
        includeRisks: true,
        includeComparisons: false,
        includeSourceTrace: true,
        includeChartCaptions: true,
        includeAlternateHooks: true,
        chainPreference: 'unknown',
        presetId: undefined,
      },
      setSettings: (s) => set((st) => ({ settings: { ...st.settings, ...s } })),

      generate: async (input: string) => {
        set({ currentInput: input, phase: 'parsing', generationError: null, currentSnapshot: null, currentThreads: [], lastDebug: null });
        const parsed = parseInput(input);
        if (!parsed.isValid) {
          set({ phase: 'failed', generationError: 'Could not determine input type. Try a contract address, protocol name, or @handle.' });
          return;
        }

        const delay = (ms: number) => new Promise(r => setTimeout(r, ms));
        set({ phase: 'fetching' });
        await delay(600);
        set({ phase: 'normalizing' });
        await delay(350);
        set({ phase: 'analyzing' });
        await delay(500);

        const snapshot = generateDemoSnapshot(parsed.identifier, parsed.entityType);
        set({ currentSnapshot: snapshot, phase: 'writing' });

        const { settings } = get();
        try {
          const result = await callGenerateAPI(snapshot, settings);
          const thread: ThreadDraft = {
            id: generateId(),
            entitySnapshotId: snapshot.id,
            tone: settings.tone,
            posts: postsFromStrings(result.posts, snapshot.id),
            hooks: result.alternateHooks.map(h => ({ id: generateId(), content: h })),
            ctas: result.alternateCTAs.map(c => ({ id: generateId(), content: c })),
            createdAt: Date.now(),
            presetUsed: settings.presetId,
            fromAI: !result.debug?.fallbackMode,
            generationTimeMs: result.debug?.generationTimeMs,
          };
          if (thread.hooks.length === 0 && thread.posts[0]) {
            thread.hooks = [{ id: generateId(), content: thread.posts[0].content }];
          }
          if (thread.ctas.length === 0 && thread.posts[thread.posts.length - 1]) {
            thread.ctas = [{ id: generateId(), content: thread.posts[thread.posts.length - 1].content }];
          }
          set({ currentThreads: [thread], phase: 'success', lastDebug: result.debug || null });
        } catch (err: any) {
          set({
            phase: 'failed',
            generationError: err?.message || 'Generation failed',
            lastDebug: {
              aiCalled: false,
              fallbackMode: true,
              fallbackReason: err?.message || 'API unreachable',
              providerStatus: { gemini: 'failed' },
              generationTimeMs: 0,
              postCount: 0,
            },
          });
        }
      },

      regenerateThread: async (tone: ToneType) => {
        const { currentSnapshot, settings } = get();
        if (!currentSnapshot) return;
        set((st) => ({ settings: { ...st.settings, tone } }));
        const newSettings = { ...settings, tone };
        try {
          const result = await callGenerateAPI(currentSnapshot, newSettings);
          const thread: ThreadDraft = {
            id: generateId(),
            entitySnapshotId: currentSnapshot.id,
            tone,
            posts: postsFromStrings(result.posts, currentSnapshot.id),
            hooks: result.alternateHooks.map(h => ({ id: generateId(), content: h })),
            ctas: result.alternateCTAs.map(c => ({ id: generateId(), content: c })),
            createdAt: Date.now(),
            presetUsed: newSettings.presetId,
            fromAI: !result.debug?.fallbackMode,
            generationTimeMs: result.debug?.generationTimeMs,
          };
          if (thread.hooks.length === 0 && thread.posts[0]) {
            thread.hooks = [{ id: generateId(), content: thread.posts[0].content }];
          }
          if (thread.ctas.length === 0 && thread.posts[thread.posts.length - 1]) {
            thread.ctas = [{ id: generateId(), content: thread.posts[thread.posts.length - 1].content }];
          }
          set((st) => ({ currentThreads: [...st.currentThreads, thread], lastDebug: result.debug || null }));
        } catch (err) {
          console.error('Regeneration failed', err);
        }
      },

      updatePost: (threadId, postId, content) =>
        set((st) => ({
          currentThreads: st.currentThreads.map(t =>
            t.id === threadId
              ? { ...t, posts: t.posts.map(p => p.id === postId ? { ...p, content, charCount: content.length } : p) }
              : t
          ),
        })),

      addPost: (threadId, afterPostId) =>
        set((st) => ({
          currentThreads: st.currentThreads.map(t => {
            if (t.id !== threadId) return t;
            const idx = t.posts.findIndex(p => p.id === afterPostId);
            const newPost: ThreadPost = { id: generateId(), content: '', charCount: 0, isHook: false, isCTA: false };
            const posts = [...t.posts];
            posts.splice(idx + 1, 0, newPost);
            return { ...t, posts };
          }),
        })),

      removePost: (threadId, postId) =>
        set((st) => ({
          currentThreads: st.currentThreads.map(t =>
            t.id === threadId ? { ...t, posts: t.posts.filter(p => p.id !== postId) } : t
          ),
        })),

      swapHook: (threadId, hookId) =>
        set((st) => ({
          currentThreads: st.currentThreads.map(t => {
            if (t.id !== threadId) return t;
            const hook = t.hooks.find(h => h.id === hookId);
            if (!hook) return t;
            return { ...t, posts: t.posts.map(p => p.isHook ? { ...p, content: hook.content, charCount: hook.content.length } : p) };
          }),
        })),

      swapCTA: (threadId, ctaId) =>
        set((st) => ({
          currentThreads: st.currentThreads.map(t => {
            if (t.id !== threadId) return t;
            const cta = t.ctas.find(c => c.id === ctaId);
            if (!cta) return t;
            return { ...t, posts: t.posts.map(p => p.isCTA ? { ...p, content: cta.content, charCount: cta.content.length } : p) };
          }),
        })),

      history: [],
      saveGeneration: () => {
        const { currentInput, currentSnapshot, currentThreads, settings } = get();
        if (!currentSnapshot || currentThreads.length === 0) return;
        const gen: SavedGeneration = {
          id: generateId(),
          input: currentInput,
          snapshot: currentSnapshot,
          threads: currentThreads,
          settings,
          createdAt: Date.now(),
        };
        set((st) => ({ history: [gen, ...st.history] }));
      },
      deleteGeneration: (id) => set((st) => ({ history: st.history.filter(h => h.id !== id) })),
      clearHistory: () => set({ history: [] }),
      loadGeneration: (id) => {
        const gen = get().history.find(h => h.id === id);
        if (!gen) return;
        set({ currentInput: gen.input, currentSnapshot: gen.snapshot, currentThreads: gen.threads, settings: gen.settings, phase: 'success' });
      },

      presets: DEFAULT_PRESETS,
      addPreset: (p) => set((st) => ({ presets: [...st.presets, { ...p, id: generateId(), createdAt: Date.now() }] })),
      updatePreset: (id, p) => set((st) => ({ presets: st.presets.map(pr => pr.id === id ? { ...pr, ...p } : pr) })),
      deletePreset: (id) => set((st) => ({ presets: st.presets.filter(p => p.id !== id || p.isDefault) })),
      duplicatePreset: (id) => {
        const pr = get().presets.find(p => p.id === id);
        if (!pr) return;
        set((st) => ({ presets: [...st.presets, { ...pr, id: generateId(), name: `${pr.name} (Copy)`, isDefault: false, createdAt: Date.now() }] }));
      },

      watchlist: [],
      addToWatchlist: (item) => {
        const exists = get().watchlist.some(w => w.input === item.input);
        if (exists) return;
        set((st) => ({ watchlist: [{ ...item, id: generateId(), addedAt: Date.now() }, ...st.watchlist] }));
      },
      removeFromWatchlist: (id) => set((st) => ({ watchlist: st.watchlist.filter(w => w.id !== id) })),
      updateWatchlistNote: (id, notes) => set((st) => ({ watchlist: st.watchlist.map(w => w.id === id ? { ...w, notes } : w) })),

      integrationKeys: {},
      integrationTestResults: {},
      setIntegrationKey: (provider, key) =>
        set((st) => ({ integrationKeys: { ...st.integrationKeys, [provider]: key }, integrationTestResults: { ...st.integrationTestResults, [provider]: undefined as any } })),
      removeIntegrationKey: (provider) =>
        set((st) => {
          const keys = { ...st.integrationKeys };
          delete keys[provider];
          const results = { ...st.integrationTestResults };
          delete results[provider];
          return { integrationKeys: keys, integrationTestResults: results };
        }),
      testIntegration: async (provider) => {
        const key = get().integrationKeys[provider];
        const isFreeTier = provider === 'defillama';
        const result: 'configured' | 'error' = (key || isFreeTier) ? 'configured' : 'error';
        set((st) => ({ integrationTestResults: { ...st.integrationTestResults, [provider]: result } }));
        return result;
      },
    }),
    {
      name: 'thread-gen-v2',
      partialize: (s) => ({
        history: s.history,
        presets: s.presets,
        watchlist: s.watchlist,
        integrationKeys: s.integrationKeys,
        settings: s.settings,
        mode: s.mode,
      }),
    }
  )
);
