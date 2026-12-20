import type { Clip } from '@shared/timeline/model';
import { KeyframeLane } from './KeyframeLane';
import { TextProps } from './TextProps';
import { TransformProps } from './TransformProps';

interface PropertiesPanelProps {
  clip: Clip | null;
  currentFrame: number;
  brandSwatches?: string[];
  onChange: (patch: Partial<Clip>) => void;
}

export function Properties({ clip, currentFrame, brandSwatches, onChange }: PropertiesPanelProps) {
  if (!clip) {
    return (
      <div className="p-4 text-center text-xs text-slate-400">
        Select a clip on the timeline to inspect and edit its properties.
      </div>
    );
  }

  const localFrame = Math.max(0, currentFrame - clip.startFrame);

  return (
    <div className="flex flex-col gap-4 p-3">
      <TransformProps clip={clip} onChange={onChange} />
      {clip.textContent !== undefined && (
        <TextProps clip={clip} brandSwatches={brandSwatches} onChange={onChange} />
      )}
      <KeyframeLane clip={clip} currentLocalFrame={localFrame} onChange={onChange} />
    </div>
  );
}
