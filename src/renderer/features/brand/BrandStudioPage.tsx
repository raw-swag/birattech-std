import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Input,
  Panel,
  Skeleton,
  Tabs,
  Textarea,
  useToast,
} from '../../design-system';
import { api } from '../../lib/api';
import { BrandTokensPanel } from './BrandTokensPanel';

export function BrandStudioPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const brandQuery = useQuery({
    queryKey: ['brand:get'],
    queryFn: () => api.invoke('brand:get', {}),
  });

  const [newService, setNewService] = useState('');
  const [newPillar, setNewPillar] = useState('');
  const [newFact, setNewFact] = useState('');
  const [newFactCategory, setNewFactCategory] = useState('general');

  const invalidate = () => void queryClient.invalidateQueries({ queryKey: ['brand:get'] });

  const updateProfile = useMutation({
    mutationFn: (input: Parameters<typeof api.invoke<'brand:updateProfile'>>[1]) =>
      api.invoke('brand:updateProfile', input),
    onSuccess: () => {
      invalidate();
      pushToast('Brand profile saved', 'success');
    },
    onError: (err) => pushToast(err.message, 'error'),
  });

  const upsertService = useMutation({
    mutationFn: (name: string) =>
      api.invoke('brand:upsertService', { name, description: '', sort: 0 }),
    onSuccess: () => {
      setNewService('');
      invalidate();
    },
  });

  const deleteService = useMutation({
    mutationFn: (id: string) => api.invoke('brand:deleteService', { id }),
    onSuccess: invalidate,
  });

  const upsertPillar = useMutation({
    mutationFn: (name: string) =>
      api.invoke('brand:upsertPillar', {
        name,
        description: '',
        shareTargetPct: null,
        sort: 0,
        archived: false,
      }),
    onSuccess: () => {
      setNewPillar('');
      invalidate();
    },
  });

  const deletePillar = useMutation({
    mutationFn: (id: string) => api.invoke('brand:deletePillar', { id }),
    onSuccess: invalidate,
  });

  const upsertFact = useMutation({
    mutationFn: () =>
      api.invoke('brand:upsertFact', {
        statement: newFact.trim(),
        sourceNote: '',
        category: newFactCategory.trim() || 'general',
      }),
    onSuccess: () => {
      setNewFact('');
      invalidate();
      pushToast('Fact added as draft (approve to include in AI context)', 'info');
    },
    onError: (err) => pushToast(err.message, 'error'),
  });

  const approveFact = useMutation({
    mutationFn: (vars: { id: string; approved: boolean }) => api.invoke('brand:approveFact', vars),
    onSuccess: invalidate,
  });

  const deleteFact = useMutation({
    mutationFn: (id: string) => api.invoke('brand:deleteFact', { id }),
    onSuccess: invalidate,
  });

  if (brandQuery.isLoading) {
    return (
      <div className="space-y-3 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (brandQuery.isError || !brandQuery.data) {
    return (
      <div className="p-6">
        <ErrorState
          message={brandQuery.error?.message ?? 'Failed to load Brand Studio'}
          onRetry={() => void brandQuery.refetch()}
        />
      </div>
    );
  }

  const { profile, services, pillars, facts } = brandQuery.data;

  const saveField = (patch: Partial<typeof profile>) => {
    updateProfile.mutate({
      companyName: patch.companyName ?? profile.companyName,
      website: patch.website ?? profile.website,
      voice: patch.voice ?? profile.voice,
      writingStyle: patch.writingStyle ?? profile.writingStyle,
      targetAudience: patch.targetAudience ?? profile.targetAudience,
      ctaPreferences: patch.ctaPreferences ?? profile.ctaPreferences,
      prohibitedClaims: patch.prohibitedClaims ?? profile.prohibitedClaims,
      prohibitedVisualStyles: patch.prohibitedVisualStyles ?? profile.prohibitedVisualStyles,
    });
  };

  return (
    <div className="space-y-4 p-6">
      <header>
        <h1 className="text-xl font-semibold text-[var(--color-primary)]">Brand Studio</h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          Single source of truth for Biratech&apos;s voice, services, pillars, and approved facts.
        </p>
      </header>

      <Tabs
        items={[
          {
            id: 'overview',
            label: 'Overview & Voice',
            content: (
              <Panel title="Profile & Voice (autosaves on blur)">
                <div className="grid max-w-2xl gap-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium">Company Name</label>
                    <Input
                      defaultValue={profile.companyName}
                      onBlur={(e) => {
                        if (e.target.value.trim() && e.target.value !== profile.companyName) {
                          saveField({ companyName: e.target.value.trim() });
                        }
                      }}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Website</label>
                    <Input
                      defaultValue={profile.website}
                      placeholder="https://..."
                      onBlur={(e) => {
                        if (e.target.value !== profile.website) {
                          saveField({ website: e.target.value });
                        }
                      }}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Brand Voice</label>
                    <Textarea
                      defaultValue={profile.voice}
                      onBlur={(e) => {
                        if (e.target.value !== profile.voice) saveField({ voice: e.target.value });
                      }}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Writing Style</label>
                    <Textarea
                      defaultValue={profile.writingStyle}
                      onBlur={(e) => {
                        if (e.target.value !== profile.writingStyle) {
                          saveField({ writingStyle: e.target.value });
                        }
                      }}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Target Audience</label>
                    <Textarea
                      defaultValue={profile.targetAudience}
                      onBlur={(e) => {
                        if (e.target.value !== profile.targetAudience) {
                          saveField({ targetAudience: e.target.value });
                        }
                      }}
                    />
                  </div>
                </div>
              </Panel>
            ),
          },
          {
            id: 'tokens',
            label: 'Design & Tokens',
            content: <BrandTokensPanel />,
          },
          {
            id: 'services',
            label: 'Services & Pillars',
            content: (
              <div className="grid gap-4 md:grid-cols-2">
                <Panel title="Services">
                  <form
                    className="mb-3 flex gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (newService.trim()) upsertService.mutate(newService.trim());
                    }}
                  >
                    <Input
                      placeholder="Add service..."
                      value={newService}
                      onChange={(e) => setNewService(e.target.value)}
                    />
                    <Button type="submit" size="sm" disabled={!newService.trim()}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </form>
                  {services.length === 0 ? (
                    <EmptyState title="No services" description="Add Biratech services above." />
                  ) : (
                    <ul className="divide-y divide-[var(--color-border)] text-sm">
                      {services.map((s) => (
                        <li key={s.id} className="flex items-center justify-between py-2">
                          <span>{s.name}</span>
                          <Button variant="ghost" size="sm" onClick={() => deleteService.mutate(s.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </Panel>

                <Panel title="Content Pillars">
                  <form
                    className="mb-3 flex gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (newPillar.trim()) upsertPillar.mutate(newPillar.trim());
                    }}
                  >
                    <Input
                      placeholder="Add content pillar..."
                      value={newPillar}
                      onChange={(e) => setNewPillar(e.target.value)}
                    />
                    <Button type="submit" size="sm" disabled={!newPillar.trim()}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </form>
                  {pillars.length === 0 ? (
                    <EmptyState title="No pillars" description="Add content pillars above." />
                  ) : (
                    <ul className="divide-y divide-[var(--color-border)] text-sm">
                      {pillars.map((p) => (
                        <li key={p.id} className="flex items-center justify-between py-2">
                          <span>{p.name}</span>
                          <Button variant="ghost" size="sm" onClick={() => deletePillar.mutate(p.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </Panel>
              </div>
            ),
          },
          {
            id: 'facts',
            label: 'Business Facts',
            content: (
              <Panel title="Approved Business Facts">
                <p className="mb-3 text-xs text-[var(--color-warning)]">
                  Only facts marked Approved are included in AI context. Unapproved facts are never sent to AI.
                </p>
                <form
                  className="mb-4 flex flex-wrap gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newFact.trim()) upsertFact.mutate();
                  }}
                >
                  <Input
                    className="min-w-64 flex-1"
                    placeholder="Verified fact statement..."
                    value={newFact}
                    onChange={(e) => setNewFact(e.target.value)}
                  />
                  <Input
                    className="w-36"
                    placeholder="Category"
                    value={newFactCategory}
                    onChange={(e) => setNewFactCategory(e.target.value)}
                  />
                  <Button type="submit" size="sm" disabled={!newFact.trim()}>
                    Add Fact
                  </Button>
                </form>

                {facts.length === 0 ? (
                  <EmptyState
                    title="No facts recorded"
                    description="Add verified facts about Biratech above."
                  />
                ) : (
                  <ul className="divide-y divide-[var(--color-border)] text-sm">
                    {facts.map((fact) => (
                      <li key={fact.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                        <div>
                          <span className="font-medium">{fact.statement}</span>
                          <div className="mt-1 flex items-center gap-2">
                            <Badge>{fact.category}</Badge>
                            <Badge tone={fact.approved ? 'success' : 'warning'}>
                              {fact.approved ? 'Approved' : 'Draft'}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              approveFact.mutate({ id: fact.id, approved: !fact.approved })
                            }
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {fact.approved ? 'Unapprove' : 'Approve'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteFact.mutate(fact.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            ),
          },
          {
            id: 'prohibitions',
            label: 'CTAs & Prohibitions',
            content: (
              <Panel title="CTAs & Prohibited Claims (comma-separated, autosaves on blur)">
                <div className="grid max-w-2xl gap-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium">CTA Preferences</label>
                    <Input
                      defaultValue={profile.ctaPreferences.join(', ')}
                      onBlur={(e) =>
                        saveField({
                          ctaPreferences: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Prohibited Claims</label>
                    <Input
                      defaultValue={profile.prohibitedClaims.join(', ')}
                      onBlur={(e) =>
                        saveField({
                          prohibitedClaims: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Prohibited Visual Styles</label>
                    <Input
                      defaultValue={profile.prohibitedVisualStyles.join(', ')}
                      onBlur={(e) =>
                        saveField({
                          prohibitedVisualStyles: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </div>
                </div>
              </Panel>
            ),
          },
        ]}
      />
    </div>
  );
}
