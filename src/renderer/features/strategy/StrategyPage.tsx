import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Input,
  Panel,
  Select,
  Skeleton,
  useToast,
} from '../../design-system';
import { api } from '../../lib/api';

export function StrategyPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const [goal, setGoal] = useState('');
  const [providerId, setProviderId] = useState('');
  const [model, setModel] = useState('');

  const ideasQuery = useQuery({
    queryKey: ['strategy:listIdeas'],
    queryFn: () => api.invoke('strategy:listIdeas', {}),
  });

  const providersQuery = useQuery({
    queryKey: ['ai:listProviders'],
    queryFn: () => api.invoke('ai:listProviders', {}),
  });

  const invalidate = () => void queryClient.invalidateQueries({ queryKey: ['strategy:listIdeas'] });

  const generateMutation = useMutation({
    mutationFn: () =>
      api.invoke('strategy:generateIdeas', {
        providerId,
        model,
        goal: goal.trim(),
        count: 3,
      }),
    onSuccess: (res) => {
      setGoal('');
      invalidate();
      pushToast(`Generated ${res.ideas.length} reel idea(s)`, 'success');
    },
    onError: (err) => pushToast(err.message, 'error'),
  });

  const updateStatus = useMutation({
    mutationFn: (vars: { id: string; status: 'accepted' | 'rejected'; rejectReason?: string }) =>
      api.invoke('strategy:updateIdeaStatus', vars),
    onSuccess: invalidate,
  });

  const llmProviders = (providersQuery.data?.providers ?? []).filter((p) => p.kind === 'llm');
  const activeProviderId = providerId || llmProviders[0]?.id || '';

  return (
    <div className="space-y-4 p-6">
      <header>
        <h1 className="text-xl font-semibold text-[var(--color-primary)]">
          AI Content Strategist
        </h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          Brand-aware Reel idea generation with explainable priority scoring.
        </p>
      </header>

      <Panel title="Generate Reel Ideas">
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (goal.trim() && activeProviderId && model.trim()) {
              generateMutation.mutate();
            }
          }}
        >
          <Select
            className="w-44"
            value={activeProviderId}
            onChange={(e) => setProviderId(e.target.value)}
            options={
              llmProviders.length > 0
                ? llmProviders.map((p) => ({ value: p.id, label: p.name }))
                : [{ value: '', label: 'No LLM provider' }]
            }
          />
          <Input
            className="w-36"
            placeholder="Model (e.g. llama3.2)"
            value={model}
            onChange={(e) => setModel(e.target.value)}
          />
          <Input
            className="min-w-64 flex-1"
            placeholder="Campaign goal (e.g. Educate founders on local automation)..."
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          />
          <Button
            type="submit"
            disabled={!goal.trim() || !activeProviderId || !model.trim() || generateMutation.isPending}
          >
            <Sparkles className="h-4 w-4" />
            Generate
          </Button>
        </form>
      </Panel>

      {ideasQuery.isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : ideasQuery.isError ? (
        <ErrorState message={ideasQuery.error.message} onRetry={() => void ideasQuery.refetch()} />
      ) : !ideasQuery.data || ideasQuery.data.ideas.length === 0 ? (
        <EmptyState
          title="No ideas generated yet"
          description="Configure a local LLM in Settings and enter a campaign goal above."
        />
      ) : (
        <div className="space-y-3">
          {ideasQuery.data.ideas.map((idea) => (
            <Panel
              key={idea.id}
              title={idea.title}
              actions={
                <div className="flex items-center gap-2">
                  <Badge tone="accent">Score: {idea.priorityScore}/5</Badge>
                  <Badge
                    tone={
                      idea.status === 'accepted'
                        ? 'success'
                        : idea.status === 'rejected'
                          ? 'danger'
                          : 'neutral'
                    }
                  >
                    {idea.status}
                  </Badge>
                </div>
              }
            >
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium">Hook:</span> {idea.hook}
                </div>
                <div className="text-[var(--color-text-muted)]">{idea.mainMessage}</div>
                <div className="flex flex-wrap gap-2 text-xs text-[var(--color-text-muted)]">
                  <span>Brand Fit: {idea.scoreBreakdown.brandFit}</span>
                  <span>Audience: {idea.scoreBreakdown.audienceRelevance}</span>
                  <span>Hook: {idea.scoreBreakdown.hookStrength}</span>
                  <span>Feasibility: {idea.scoreBreakdown.productionFeasibility}</span>
                  <span>Variety: {idea.scoreBreakdown.variety}</span>
                  <span>Evidence: {idea.scoreBreakdown.evidenceSupport}</span>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => updateStatus.mutate({ id: idea.id, status: 'accepted' })}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      updateStatus.mutate({
                        id: idea.id,
                        status: 'rejected',
                        rejectReason: 'Not aligned with current focus',
                      })
                    }
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </Button>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
