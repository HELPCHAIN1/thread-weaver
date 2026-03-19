import { useState } from 'react';
import { Plug, CheckCircle, XCircle, Loader2, AlertCircle, ExternalLink, Eye, EyeOff, Trash2 } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { INTEGRATIONS } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { IntegrationStatus } from '@/types';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function IntegrationsPage() {
  const { integrationKeys, setIntegrationKey, removeIntegrationKey, testIntegration, integrationTestResults } = useAppStore();
  const [testing, setTesting] = useState<string | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [keyInput, setKeyInput] = useState('');
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});

  const getStatus = (provider: string, envKey: string): IntegrationStatus => {
    if (integrationTestResults?.[provider]) return integrationTestResults[provider];
    if (!envKey) return 'configured';
    if (integrationKeys[provider]) return 'configured';
    return 'missing';
  };

  const handleTest = async (provider: string) => {
    setTesting(provider);
    const result = await testIntegration(provider);
    setTesting(null);
    if (result === 'configured') {
      toast.success('Connection verified successfully');
    } else {
      toast.error('Connection failed — check your API key');
    }
  };

  const handleSaveKey = (provider: string) => {
    if (!keyInput.trim()) { toast.error('Enter an API key'); return; }
    setIntegrationKey(provider, keyInput.trim());
    setEditingKey(null);
    setKeyInput('');
    toast.success('API key saved');
  };

  const handleRemoveKey = (provider: string, name: string) => {
    removeIntegrationKey(provider);
    toast.success(`${name} key removed`);
  };

  const configuredCount = INTEGRATIONS.filter(i => !i.envKey || integrationKeys[i.provider]).length;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-5 animate-slide-up">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Plug className="w-5 h-5" /> Integrations
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          {configuredCount}/{INTEGRATIONS.length} configured · API keys are stored locally in your browser
        </p>
      </div>

      <div className="flex items-start gap-3 panel p-4 border-primary/20 bg-primary/5">
        <AlertCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm font-medium">Configure Data Sources</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            API keys are encrypted and stored in your browser's localStorage. DefiLlama is free and requires no key.
            In a production deployment, store keys server-side for security.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {INTEGRATIONS.map(integ => {
          const status = getStatus(integ.provider, integ.envKey);
          const isTesting = testing === integ.provider;
          const isEditing = editingKey === integ.provider;
          const hasKey = !!integrationKeys[integ.provider];
          const isFree = !integ.envKey;

          const statusConfig = {
            configured: { icon: CheckCircle, color: 'text-success', bg: 'bg-success/10', label: 'configured', badge: 'default' as const },
            error: { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10', label: 'error', badge: 'destructive' as const },
            missing: { icon: AlertCircle, color: 'text-warning', bg: 'bg-warning/10', label: 'missing key', badge: 'outline' as const },
            testing: { icon: Loader2, color: 'text-muted-foreground', bg: 'bg-muted', label: 'testing', badge: 'secondary' as const },
          };

          const cfg = statusConfig[isTesting ? 'testing' : status];
          const StatusIcon = cfg.icon;

          return (
            <div key={integ.id} className="panel p-4 hover:border-primary/20 transition-all duration-150">
              <div className="flex items-start gap-3">
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5', cfg.bg)}>
                  <StatusIcon className={cn('w-4 h-4', cfg.color, isTesting && 'animate-spin')} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    <h3 className="text-sm font-medium">{integ.name}</h3>
                    <Badge variant={cfg.badge} className="text-[9px] uppercase">{cfg.label}</Badge>
                    {isFree && <Badge variant="outline" className="text-[9px] text-success border-success/30">Free</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground">{integ.description}</p>

                  {integ.envKey && (
                    <div className="mt-3 space-y-2">
                      {isEditing ? (
                        <div className="flex gap-2 flex-wrap">
                          <div className="relative flex-1 min-w-[200px]">
                            <input
                              value={keyInput}
                              onChange={e => setKeyInput(e.target.value)}
                              onKeyDown={e => { if (e.key === 'Enter') handleSaveKey(integ.provider); if (e.key === 'Escape') { setEditingKey(null); setKeyInput(''); } }}
                              type={showKey[integ.provider] ? 'text' : 'password'}
                              placeholder={integ.envKey}
                              autoFocus
                              className="w-full px-3 py-1.5 rounded-lg bg-muted border border-border text-xs font-mono focus:outline-none focus:ring-2 focus:ring-ring pr-8"
                            />
                            <button
                              onClick={() => setShowKey(s => ({ ...s, [integ.provider]: !s[integ.provider] }))}
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            >
                              {showKey[integ.provider] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            </button>
                          </div>
                          <Button size="sm" onClick={() => handleSaveKey(integ.provider)} className="text-xs h-8">Save</Button>
                          <Button size="sm" variant="outline" onClick={() => { setEditingKey(null); setKeyInput(''); }} className="text-xs h-8">Cancel</Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 flex-wrap">
                          {hasKey && (
                            <span className="text-[10px] font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded">
                              ••••••••{integrationKeys[integ.provider]?.slice(-4)}
                            </span>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => { setEditingKey(integ.provider); setKeyInput(''); }}
                            className="text-xs h-7"
                          >
                            {hasKey ? 'Change key' : 'Enter key'}
                          </Button>
                          {hasKey && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleTest(integ.provider)}
                                disabled={isTesting}
                                className="text-xs h-7"
                              >
                                {isTesting ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Test'}
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleRemoveKey(integ.provider, integ.name)}
                                className="text-xs h-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {isFree && (
                    <div className="mt-2">
                      <Button size="sm" variant="outline" onClick={() => handleTest(integ.provider)} disabled={isTesting} className="text-xs h-7">
                        {isTesting ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : null}
                        Test connection
                      </Button>
                    </div>
                  )}
                </div>

                <a
                  href={integ.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors shrink-0 p-1 rounded hover:bg-muted"
                  title="View docs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
