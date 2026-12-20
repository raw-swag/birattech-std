import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Badge, Button, Input, Panel, ProgressBar, useToast } from '../../design-system';
import { api } from '../../lib/api';

export function OnboardingWizard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const settingsQuery = useQuery({
    queryKey: ['settings:getAll'],
    queryFn: () => api.invoke('settings:getAll', {}),
  });

  const [step, setStep] = useState(0);
  const [workspacePath, setWorkspacePath] = useState('');
  const [timezone, setTimezone] = useState('Asia/Kolkata');

  const saveMutation = useMutation({
    mutationFn: (vars: { key: Parameters<typeof api.invoke<'settings:set'>>[1]['key']; value: unknown }) =>
      api.invoke('settings:set', vars),
    onError: (err) => pushToast(err.message, 'error'),
  });

  const detectFfmpeg = useMutation({
    mutationFn: () => api.invoke('tools:detect', { tool: 'ffmpeg' }),
  });

  async function finishOnboarding() {
    await saveMutation.mutateAsync({ key: 'onboarding.completed', value: true });
    await queryClient.invalidateQueries({ queryKey: ['settings:getAll'] });
    pushToast('Setup complete', 'success');
    void navigate('/');
  }

  const currentWorkspace = workspacePath || settingsQuery.data?.['general.workspacePath'] || '';

  return (
    <div className="mx-auto max-w-xl space-y-6 p-8">
      <header>
        <h1 className="text-xl font-semibold text-[var(--color-primary)]">
          Welcome to Biratech Reel Studio
        </h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          Quick local-first setup (you can change these anytime in Settings).
        </p>
      </header>

      <ProgressBar value={((step + 1) / 3) * 100} label={`Step ${step + 1} of 3`} />

      {step === 0 && (
        <Panel title="1. Workspace Folder">
          <div className="space-y-3">
            <Input
              value={currentWorkspace}
              onChange={(e) => setWorkspacePath(e.target.value)}
            />
            <div className="flex justify-between">
              <Button variant="ghost" onClick={() => void finishOnboarding()}>
                Skip setup
              </Button>
              <Button
                onClick={async () => {
                  if (currentWorkspace) {
                    await saveMutation.mutateAsync({
                      key: 'general.workspacePath',
                      value: currentWorkspace,
                    });
                  }
                  setStep(1);
                }}
              >
                Next
              </Button>
            </div>
          </div>
        </Panel>
      )}

      {step === 1 && (
        <Panel title="2. Timezone">
          <div className="space-y-3">
            <Input value={timezone} onChange={(e) => setTimezone(e.target.value)} />
            <div className="flex justify-between">
              <Button variant="secondary" onClick={() => setStep(0)}>
                Back
              </Button>
              <Button
                onClick={async () => {
                  await saveMutation.mutateAsync({ key: 'general.timezone', value: timezone });
                  setStep(2);
                }}
              >
                Next
              </Button>
            </div>
          </div>
        </Panel>
      )}

      {step === 2 && (
        <Panel title="3. FFmpeg Detection">
          <div className="space-y-3">
            <p className="text-sm text-[var(--color-text-muted)]">
              FFmpeg is used for video rendering and thumbnails (optional during planning).
            </p>
            <Button variant="secondary" size="sm" onClick={() => detectFfmpeg.mutate()}>
              Check FFmpeg
            </Button>
            {detectFfmpeg.data && (
              <div>
                <Badge tone={detectFfmpeg.data.found ? 'success' : 'warning'}>
                  {detectFfmpeg.data.found
                    ? `Detected v${detectFfmpeg.data.version ?? ''}`
                    : 'Not found on PATH (you can configure it later)'}
                </Badge>
              </div>
            )}
            <div className="flex justify-between pt-2">
              <Button variant="secondary" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button onClick={() => void finishOnboarding()}>Finish</Button>
            </div>
          </div>
        </Panel>
      )}
    </div>
  );
}
