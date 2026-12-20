import { useState } from 'react';
import { Badge, Panel, Textarea } from '../../design-system';

const MAX_CAPTION_CHARS = 2200;

export function CaptionsEditor({
  initialCaption = '',
  initialHashtags = [],
}: {
  initialCaption?: string;
  initialHashtags?: string[];
}) {
  const [caption, setCaption] = useState(initialCaption);

  return (
    <Panel
      title="Instagram Caption & Hashtags"
      actions={
        <Badge tone={caption.length > MAX_CAPTION_CHARS ? 'warning' : 'neutral'}>
          {caption.length} / {MAX_CAPTION_CHARS} (unverified limit)
        </Badge>
      }
    >
      <div className="space-y-3">
        <Textarea
          rows={4}
          placeholder="Write or generate Instagram caption..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />
        {initialHashtags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {initialHashtags.map((tag) => (
              <Badge key={tag} tone="accent">
                {tag.startsWith('#') ? tag : `#${tag}`}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </Panel>
  );
}
