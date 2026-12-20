import type { Storyboard } from '@shared/schemas/storyboard';
import { Badge, EmptyState, Panel } from '../../design-system';

export function StoryboardView({ storyboard }: { storyboard: Storyboard | null }) {
  if (!storyboard || storyboard.shots.length === 0) {
    return (
      <EmptyState
        title="No storyboard generated"
        description="Generate a storyboard from a script to preview shots and asset requirements."
      />
    );
  }

  return (
    <div className="space-y-3">
      {storyboard.shots.map((shot) => (
        <Panel
          key={shot.id}
          title={`Shot ${shot.order + 1} — ${shot.framing}`}
          actions={
            <div className="flex items-center gap-2">
              <Badge>{shot.durationSec}s</Badge>
              <Badge tone={shot.needsAsset ? 'warning' : 'success'}>
                {shot.needsAsset ? 'Needs asset' : 'Asset matched'}
              </Badge>
            </div>
          }
        >
          <div className="space-y-1 text-sm text-[var(--color-text-muted)]">
            {shot.onScreenText && <div>On-screen: {shot.onScreenText}</div>}
            {shot.voiceoverText && <div>VO: {shot.voiceoverText}</div>}
            <div className="text-xs">Text placement: {shot.textPlacementHint}</div>
          </div>
        </Panel>
      ))}
    </div>
  );
}
