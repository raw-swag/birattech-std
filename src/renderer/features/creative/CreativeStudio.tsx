import { useState } from 'react';

interface CreativeStudioProps {
  online?: boolean;
  onGenerate?: (prompt: string, seed: number) => void;
}

export function CreativeStudio({ online = false, onGenerate }: CreativeStudioProps) {
  const [prompt, setPrompt] = useState('');
  const [seed, setSeed] = useState(42);

  return (
    <div className="flex flex-col gap-3 p-4 text-xs text-slate-200">
      <h2 className="text-sm font-semibold text-slate-100">Creative Asset Studio (ComfyUI)</h2>
      {!online && (
        <div className="rounded border border-slate-700 bg-slate-900 p-3 text-slate-300">
          ComfyUI is offline. Start ComfyUI on <code>http://127.0.0.1:8188</code> to enable local
          image generation.
        </div>
      )}
      <textarea
        rows={3}
        placeholder="Describe background or concept art..."
        aria-label="Image prompt"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        disabled={!online}
        className="rounded border border-slate-700 bg-slate-900 px-2 py-1.5 disabled:opacity-50"
      />
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-1.5">
          <span className="text-slate-400">Seed</span>
          <input
            type="number"
            aria-label="Seed"
            value={seed}
            onChange={(e) => setSeed(Number(e.target.value))}
            disabled={!online}
            className="w-24 rounded border border-slate-700 bg-slate-900 px-2 py-1 disabled:opacity-50"
          />
        </label>
        <button
          type="button"
          disabled={!online || prompt.trim().length === 0}
          onClick={() => onGenerate?.(prompt, seed)}
          className="rounded bg-cyan-700 px-3 py-1.5 font-medium text-white hover:bg-cyan-600 disabled:opacity-40"
        >
          Generate Image
        </button>
      </div>
    </div>
  );
}
