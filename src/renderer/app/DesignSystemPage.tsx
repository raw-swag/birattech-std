import { useState } from 'react';
import {
  Badge,
  Button,
  Checkbox,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Input,
  Menu,
  Panel,
  ProgressBar,
  Select,
  Skeleton,
  SplitPane,
  Switch,
  Tabs,
  Textarea,
  Tooltip,
  useToast,
} from '../design-system';

export function DesignSystemPage() {
  const [checked, setChecked] = useState(false);
  const [switched, setSwitched] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { pushToast } = useToast();

  return (
    <div className="space-y-6 p-6">
      <header>
        <h1 className="text-xl font-semibold text-[var(--color-primary)]">
          Design System (Dev Only)
        </h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          Navy / White / Icy-Blue / Cyan light theme primitives.
        </p>
      </header>

      <Panel title="Buttons & Badges">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            Delete
          </Button>
          <Badge tone="primary">Primary</Badge>
          <Badge tone="accent">Accent</Badge>
          <Badge tone="success">Success</Badge>
          <Badge tone="warning">Warning</Badge>
          <Badge tone="danger">Danger</Badge>
        </div>
      </Panel>

      <Panel title="Inputs & Controls">
        <div className="grid max-w-xl gap-3">
          <Input placeholder="Project name..." />
          <Textarea placeholder="Script notes..." />
          <Select
            options={[
              { value: '1080x1920', label: '1080x1920 (Reel 9:16)' },
              { value: '30', label: '30 fps' },
            ]}
          />
          <div className="flex items-center gap-6">
            <Checkbox label="Enable proxy" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
            <Switch label="Auto-save" checked={switched} onChange={setSwitched} />
          </div>
        </div>
      </Panel>

      <Panel title="Tabs, Tooltip, Menu & Toast">
        <div className="mb-4 flex items-center gap-3">
          <Tooltip label="Triggers a live toast">
            <Button size="sm" onClick={() => pushToast('Saved to local workspace', 'success')}>
              Show Toast
            </Button>
          </Tooltip>
          <Menu
            label="Actions"
            items={[
              { id: '1', label: 'Export', onSelect: () => pushToast('Export clicked') },
              { id: '2', label: 'Duplicate', onSelect: () => pushToast('Duplicate clicked') },
            ]}
          />
        </div>
        <Tabs
          items={[
            { id: 'overview', label: 'Overview', content: <p className="text-sm">Overview tab</p> },
            { id: 'history', label: 'History', content: <p className="text-sm">History tab</p> },
          ]}
        />
      </Panel>

      <Panel title="Feedback & SplitPane">
        <div className="space-y-4">
          <ProgressBar value={64} label="Render progress (64%)" />
          <Skeleton className="h-6 w-48" />
          <div className="h-32 rounded border border-[var(--color-border)]">
            <SplitPane
              left={<div className="p-3 text-sm">Left pane</div>}
              right={<div className="p-3 text-sm">Right pane</div>}
            />
          </div>
          <EmptyState title="No items" description="Empty state preview." />
          <ErrorState message="Sample error state" errorId="sample-id" />
        </div>
      </Panel>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => pushToast('Confirmed', 'warning')}
        title="Confirm action"
        message="Are you sure you want to proceed?"
        destructive
      />
    </div>
  );
}
