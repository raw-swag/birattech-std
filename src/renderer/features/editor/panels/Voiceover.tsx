import { useState } from 'react';

interface VoiceoverPanelProps {
  onGenerate: (req: { text: string; voiceId: string; speed: number }) => void;
  configured?: boolean;
}

export function Voiceover({ onGenerate, configured = false }: VoiceoverPanelProps) {
  const [text, setText] = useState('');
  const [voiceId, setVoiceId] = useState('en_US-lessac-medium');
  const [speed, setSpeed] = useState(1);

  return (
    <div className="flex flex-col gap-3 p-3 text-xs text-slate-200">
      <div className="font-semibold text-slate-300">Voiceover (Local Piper TTS)</div>
      {!configured && (
        <div className="rounded border border-amber-500/40 bg-amber-950/40 p-2 text-amber-200">
          Piper binary/voice model not configured. Set paths in Settings &gt; Local AI.
        </div>
      )}
      <label className="flex flex-col gap-1">
        <span className="text-slate-400">Voice</span>
        <select
          aria-label="TTS voice"
          value={voiceId}
          onChange={(e) => setVoiceId(e.target.value)}
          className="rounded border border-slate-700 bg-slate-900 px-2 py-1"
        >
          <option value="en_US-lessac-medium">en_US-lessac-medium (MIT)</option>
          <option value="en_GB-alan-medium">en_GB-alan-medium (MIT)</option>
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-slate-400">Speed ({speed}x)</span>
        <input
          type="range"
          min="0.75"
          max="1.5"
          step="0.05"
          aria-label="TTS speed"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
        />
      </label>
      <textarea
        rows={3}
        placeholder="Enter voiceover script..."
        aria-label="Voiceover script"
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="rounded border border-slate-700 bg-slate-900 px-2 py-1"
      />
      <button
        type="button"
        disabled={!configured || text.trim().length === 0}
        onClick={() => onGenerate({ text, voiceId, speed })}
        className="rounded bg-cyan-700 px-3 py-1.5 font-medium text-white hover:bg-cyan-600 disabled:opacity-40"
      >
        Generate Voiceover
      </button>
    </div>
  );
}
