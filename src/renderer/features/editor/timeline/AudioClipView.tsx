interface AudioClipViewProps {
  label: string;
  peaks: number[];
  volume: number;
}

export function AudioClipView({ label, peaks, volume }: AudioClipViewProps) {
  return (
    <div className="flex h-full w-full flex-col justify-between overflow-hidden rounded bg-emerald-950/70 px-1.5 py-1 text-[10px] text-emerald-200">
      <div className="flex items-center justify-between truncate">
        <span className="truncate font-medium">{label}</span>
        <span className="text-emerald-400">{Math.round(volume * 100)}%</span>
      </div>
      <div className="flex h-5 items-end gap-px" aria-label="Audio waveform">
        {peaks.length === 0 ? (
          <div className="h-px w-full bg-emerald-700/50" />
        ) : (
          peaks.map((peak, i) => (
            <div
              key={i}
              style={{ height: `${Math.max(8, Math.round(peak * 100))}%` }}
              className="flex-1 rounded-t bg-emerald-400/80"
            />
          ))
        )}
      </div>
    </div>
  );
}
