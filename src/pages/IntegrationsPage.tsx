import { useState } from 'react';
import { Plug, CheckCircle, XCircle, Loader2, AlertCircle, ExternalLink } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { INTEGRATIONS } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { IntegrationStatus } from '@/types';
import { toast } from 'sonner';

export default function IntegrationsPage() {
  const { integrationKeys, setIntegrationKey, testIntegration } = useAppStore();
  const [testing, setTesting] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, IntegrationStatus>>({});
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [keyInput, setKeyInput] = useState('');

  const getStatus = (provider: string, envKey: string): IntegrationStatus => {
    if (testResults[provider]) return testResults[provider];
    if (!envKey) return 'configured'; // free API like DefiLlama
    if (integrationKeys[provider]) return 'configured';
    return 'missing';
  };

  const handleTest = async (provider: string) => {
    setTesting(provider);
    const result = await testIntegration(provider);
    setTestResults(prev => ({ ...prev, [provider]: result }));
    setTesting(null);
    toast.success(result === 'configured' ? 'Connection successful' : 'Connection failed');
  };

  const handleSaveKey = (provider: string) => {
    if (keyInput.trim()) {
      setIntegrationKey(provider, keyInput.trim());
      toast.success('API key saved');
    }
    setEditingKey(null);
    setKeyInput('');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold flex items-center gap-2"><Plug className="w-5 h-5" /> Integrations</h1>
      </div>

      <div className="flex items-start gap-3 panel p-4 border-primary/20 bg-primary/5">
        <AlertCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium">Configure Data Sources</p>
          <p className="text-xs text-muted-foreground mt-0.5">API keys are stored locally. In production, use secure server-side storage. DefiLlama is free and requires no key.</p>
        </div>
      </div>

      <div className="space-y-3">
        {INTEGRATIONS.map(integ => {
          const status = getStatus(integ.provider, integ.envKey);
          const StatusIcon = status === 'configured' ? CheckCircle : status === 'error' ? XCircle : AlertCircle;
          const statusColor = status === 'configured' ? 'text-success' : status === 'error' ? 'text-destructive' : 'text-warning';

          return (
            <div key={integ.id} className="panel p-4 group hover:border-primary/30 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <StatusIcon className={`w-4 h-4 ${statusColor}`} />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-medium">{integ.name}</h3>
                      <Badge variant={status === 'configured' ? 'default' : 'outline'} className="text-[9px] uppercase">{status}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{integ.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {integ.envKey && (
                    <>
                      {editingKey === integ.provider ? (
                        <div className="flex gap-1.5">
                          <input value={keyInput} onChange={e => setKeyInput(e.target.value)} type="password" placeholder={integ.envKey}
                            className="w-48 bg-muted border border-border rounded px-2 py-1 text-xs font-mono focus:outline-none" />
                          <Button size="sm" variant="outline" onClick={() => handleSaveKey(integ.provider)} className="text-xs h-7">Save</Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditingKey(null)} className="text-xs h-7">Cancel</Button>
                        </div>
                      ) : (
                        <Button size="sm" variant="outline" onClick={() => { setEditingKey(integ.provider); setKeyInput(integrationKeys[integ.provider] || ''); }} className="text-xs h-7">
                          {integrationKeys[integ.provider] ? 'Update Key' : 'Add Key'}
                        </Button>
                      )}
                    </>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => handleTest(integ.provider)} disabled={testing === integ.provider}
                    className="text-xs h-7 gap-1">
                    {testing === integ.provider ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Test'}
                  </Button>
                </div>
              </div>
              {integ.envKey && integrationKeys[integ.provider] && (
                <p className="text-[10px] text-muted-foreground mt-2 font-mono">Key: ••••{integrationKeys[integ.provider].slice(-6)}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
