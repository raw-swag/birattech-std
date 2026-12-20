import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Panel,
  Select,
  useToast,
} from '../../design-system';
import { api } from '../../lib/api';

export function AiProvidersPanel() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const [name, setName] = useState('');
  const [kind, setKind] = useState<'llm' | 'stt' | 'tts' | 'image'>('llm');
  const [adapter, setAdapter] = useState('ollama');
  const [endpoint, setEndpoint] = useState('http://localhost:11434');

  const providersQuery = useQuery({
    queryKey: ['ai:listProviders'],
    queryFn: () => api.invoke('ai:listProviders', {}),
  });

  const invalidate = () => void queryClient.invalidateQueries({ queryKey: ['ai:listProviders'] });

  const addMutation = useMutation({
    mutationFn: () =>
      api.invoke('ai:upsertProvider', {
        kind,
        adapter,
        name: name.trim(),
        config: { endpoint },
        enabled: true,
      }),
    onSuccess: () => {
      setName('');
      invalidate();
      pushToast('AI provider added', 'success');
    },
    onError: (err) => pushToast(err.message, 'error'),
  });

  const checkHealth = useMutation({
    mutationFn: (id: string) => api.invoke('ai:checkHealth', { id }),
    onSuccess: (res) => {
      invalidate();
      pushToast(res.message ?? (res.ok ? 'Provider healthy' : 'Provider unreachable'), res.ok ? 'success' : 'warning');
    },
  });

  const [testModel, setTestModel] = useState('');
  const testGen = useMutation({
    mutationFn: (vars: { providerId: string; model: string }) =>
      api.invoke('ai:testGeneration', vars),
    onSuccess: (res) => {
      pushToast(
        res.ok
          ? `Test generation succeeded in ${res.durationMs}ms`
          : `Test generation failed: ${res.error ?? 'unknown'}`,
        res.ok ? 'success' : 'error',
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.invoke('ai:deleteProvider', { id }),
    onSuccess: invalidate,
  });

  const providers = providersQuery.data?.providers ?? [];

  return (
    <div className="space-y-4">
      <Panel title="Add AI Provider">
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) addMutation.mutate();
          }}
        >
          <Select
            className="w-28"
            value={kind}
            onChange={(e) => setKind(e.target.value as typeof kind)}
            options={[
              { value: 'llm', label: 'LLM' },
              { value: 'stt', label: 'STT' },
              { value: 'tts', label: 'TTS' },
              { value: 'image', label: 'Image' },
            ]}
          />
          <Select
            className="w-36"
            value={adapter}
            onChange={(e) => setAdapter(e.target.value)}
            options={[
              { value: 'ollama', label: 'Ollama' },
              { value: 'llamacpp', label: 'llama.cpp' },
              { value: 'whispercpp', label: 'whisper.cpp' },
              { value: 'piper', label: 'Piper' },
              { value: 'comfyui', label: 'ComfyUI' },
            ]}
          />
          <Input
            className="w-40"
            placeholder="Provider name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            className="min-w-48 flex-1"
            placeholder="Endpoint or path"
            value={endpoint}
            onChange={(e) => setEndpoint(e.target.value)}
          />
          <Button type="submit" size="sm" disabled={!name.trim()}>
            Add
          </Button>
        </form>
      </Panel>

      <Panel title="Configured Providers">
        {providers.length === 0 ? (
          <EmptyState
            title="No AI providers configured"
            description="Add a local AI provider above. Real adapters are wired in Phase 3.1 and Phase 5.3–5.5."
          />
        ) : (
          <ul className="divide-y divide-[var(--color-border)] text-sm">
            {providers.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{p.name}</span>
                  <Badge>{p.kind}</Badge>
                  <Badge>{p.adapter}</Badge>
                  <Badge
                    tone={
                      p.lastHealthOk === null
                        ? 'neutral'
                        : p.lastHealthOk
                          ? 'success'
                          : 'danger'
                    }
                  >
                    {p.lastHealthOk === null
                      ? 'unchecked'
                      : p.lastHealthOk
                        ? 'ok'
                        : 'unreachable'}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  {p.kind === 'llm' && (
                    <>
                      <Input
                        className="w-32"
                        placeholder="Model name"
                        value={testModel}
                        onChange={(e) => setTestModel(e.target.value)}
                      />
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={!testModel.trim() || testGen.isPending}
                        onClick={() => testGen.mutate({ providerId: p.id, model: testModel.trim() })}
                      >
                        Test Gen
                      </Button>
                    </>
                  )}
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => checkHealth.mutate(p.id)}
                  >
                    Test Health
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteMutation.mutate(p.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
