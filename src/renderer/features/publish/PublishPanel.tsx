import { useState } from 'react';

interface PublishPanelProps {
  connected?: boolean;
  onPublish?: (req: { caption: string; shareToFeed: boolean }) => void;
}

export function PublishPanel({ connected = false, onPublish }: PublishPanelProps) {
  const [caption, setCaption] = useState('');
  const [shareToFeed, setShareToFeed] = useState(true);

  return (
    <div className="flex flex-col gap-3 p-4 text-xs text-slate-200">
      <h2 className="text-sm font-semibold text-slate-100">Publish to Instagram Reels</h2>
      {!connected && (
        <div className="rounded border border-amber-500/40 bg-amber-950/40 p-2.5 text-amber-200">
          Instagram account not connected. Connect your Professional account in Settings &gt;
          Instagram.
        </div>
      )}
      <label className="flex flex-col gap-1">
        <span className="text-slate-400">Caption</span>
        <textarea
          rows={4}
          placeholder="Write your Reel caption and hashtags..."
          aria-label="Reel caption"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          disabled={!connected}
          className="rounded border border-slate-700 bg-slate-900 px-2 py-1.5 disabled:opacity-50"
        />
      </label>
      <label className="flex items-center gap-2 text-slate-300">
        <input
          type="checkbox"
          checked={shareToFeed}
          onChange={(e) => setShareToFeed(e.target.checked)}
          disabled={!connected}
        />
        Also share to Instagram Feed
      </label>
      <button
        type="button"
        disabled={!connected || caption.trim().length === 0}
        onClick={() => onPublish?.({ caption, shareToFeed })}
        className="rounded bg-cyan-700 px-3 py-1.5 font-medium text-white hover:bg-cyan-600 disabled:opacity-40"
      >
        Publish Reel
      </button>
    </div>
  );
}
