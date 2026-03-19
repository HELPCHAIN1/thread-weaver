import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { EntitySnapshot, ThreadDraft, GenerationSettings, GenerationPhase, UserPreset, WatchlistItem, SavedGeneration, ToneType } from '@/types';
import { DEFAULT_PRESETS } from '@/lib/constants';
import { generateId } from '@/lib/format';
import { parseInput } from '@/lib/parser';
import { generateDemoSnapshot, generateDemoThread } from '@/lib/demo-data';

interface AppState {
  mode: 'demo' | 'live';
  setMode: (m: 'demo' | 'live') => void;

  phase: GenerationPhase;
  currentInput: string;
  currentSnapshot: EntitySnapshot | null;
  currentThreads: ThreadDraft[];
  settings: GenerationSettings;
  setSettings: (s: Partial<GenerationSettings>) => void;
  generate: (input: string) => Promise<void>;
  regenerateThread: (tone: ToneType) => void;

  updatePost: (threadId: string, postId: string, content: string) => void;
  addPost: (threadId: string, afterPostId: string) => void;
  removePost: (threadId: string, postId: string) => void;
  swapHook: (threadId: string, hookId: string) => void;
  swapCTA: (threadId: string, ctaId: string) => void;

  history: SavedGeneration[];
  saveGeneration: () => void;
  deleteGeneration: (id: string) => void;
  loadGeneration: (id: string) => void;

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

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      mode: 'demo',
      setMode: (m) => set({ mode: m }),

      phase: 'idle',
      currentInput: '',
      currentSnapshot: null,
      currentThreads: [],
      settings: {
        tone: 'balanced',
        threadLength: 'medium',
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
        set({ currentInput: input, phase: 'parsing', currentSnapshot: null, currentThreads: [] });
        const parsed = parseInput(input);
        if (!parsed.isValid) {
          set({ phase: 'failed' });
          return;
        }
        const delay = (ms: number) => new Promise(r => setTimeout(r, ms));
        set({ phase: 'fetching' });
        await delay(900);
        set({ phase: 'normalizing' });
        await delay(450);
        set({ phase: 'analyzing' });
        await delay(650);
        set({ phase: 'charting' });
        await delay(450);

        const snapshot = generateDemoSnapshot(parsed.identifier, parsed.entityType);
        set({ currentSnapshot: snapshot, phase: 'writing' });
        await delay(750);

        const { settings } = get();
        const thread = generateDemoThread(snapshot, settings.tone);
        set({ currentThreads: [thread], phase: 'success' });
      },

      regenerateThread: (tone) => {
        const { currentSnapshot } = get();
        if (!currentSnapshot) return;
        const thread = generateDemoThread(currentSnapshot, tone);
        set((st) => ({
          currentThreads: [...st.currentThreads, thread],
          settings: { ...st.settings, tone },
        }));
      },

      updatePost: (threadId, postId, content) =>
        set((st) => ({
          currentThreads: st.currentThreads.map(t =>
            t.id === threadId
              ? {
                  ...t,
                  posts: t.posts.map(p =>
                    p.id === postId ? { ...p, content, charCount: content.length } : p
                  ),
                }
              : t
          ),
        })),

      addPost: (threadId, afterPostId) =>
        set((st) => ({
          currentThreads: st.currentThreads.map(t => {
            if (t.id !== threadId) return t;
            const idx = t.posts.findIndex(p => p.id === afterPostId);
            const newPost = { id: generateId(), content: '', charCount: 0, isHook: false, isCTA: false };
            const posts = [...t.posts];
            posts.splice(idx + 1, 0, newPost);
            return { ...t, posts };
          }),
        })),

      removePost: (threadId, postId) =>
        set((st) => ({
          currentThreads: st.currentThreads.map(t =>
            t.id === threadId
              ? { ...t, posts: t.posts.filter(p => p.id !== postId) }
              : t
          ),
        })),

      swapHook: (threadId, hookId) =>
        set((st) => ({
          currentThreads: st.currentThreads.map(t => {
            if (t.id !== threadId) return t;
            const hook = t.hooks.find(h => h.id === hookId);
            if (!hook) return t;
            return {
              ...t,
              posts: t.posts.map(p => p.isHook ? { ...p, content: hook.content, charCount: hook.content.length } : p),
            };
          }),
        })),

      swapCTA: (threadId, ctaId) =>
        set((st) => ({
          currentThreads: st.currentThreads.map(t => {
            if (t.id !== threadId) return t;
            const cta = t.ctas.find(c => c.id === ctaId);
            if (!cta) return t;
            return {
              ...t,
              posts: t.posts.map(p => p.isCTA ? { ...p, content: cta.content, charCount: cta.content.length } : p),
            };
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
      loadGeneration: (id) => {
        const gen = get().history.find(h => h.id === id);
        if (!gen) return;
        set({
          currentInput: gen.input,
          currentSnapshot: gen.snapshot,
          currentThreads: gen.threads,
          settings: gen.settings,
          phase: 'success',
        });
      },

      presets: DEFAULT_PRESETS,
      addPreset: (p) => set((st) => ({ presets: [...st.presets, { ...p, id: generateId(), createdAt: Date.now() }] })),
      updatePreset: (id, p) => set((st) => ({ presets: st.presets.map(pr => pr.id === id ? { ...pr, ...p } : pr) })),
      deletePreset: (id) => set((st) => ({ presets: st.presets.filter(p => p.id !== id || p.isDefault) })),
      duplicatePreset: (id) => {
        const pr = get().presets.find(p => p.id === id);
        if (!pr) return;
        set((st) => ({
          presets: [...st.presets, { ...pr, id: generateId(), name: `${pr.name} (Copy)`, isDefault: false, createdAt: Date.now() }],
        }));
      },

      watchlist: [],
      addToWatchlist: (item) => {
        const exists = get().watchlist.some(w => w.input === item.input);
        if (exists) return;
        set((st) => ({ watchlist: [{ ...item, id: generateId(), addedAt: Date.now() }, ...st.watchlist] }));
      },
      removeFromWatchlist: (id) => set((st) => ({ watchlist: st.watchlist.filter(w => w.id !== id) })),
      updateWatchlistNote: (id, notes) =>
        set((st) => ({ watchlist: st.watchlist.map(w => w.id === id ? { ...w, notes } : w) })),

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
