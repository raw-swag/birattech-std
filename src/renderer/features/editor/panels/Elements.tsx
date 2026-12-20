import { MOTION_ELEMENTS, type MotionElement } from '@shared/timeline/elements/library';

interface ElementsPanelProps {
  onInsert: (element: MotionElement) => void;
}

export function Elements({ onInsert }: ElementsPanelProps) {
  return (
    <div className="flex flex-col gap-2 p-3 text-xs text-slate-200">
      <div className="font-semibold text-slate-300">Motion Elements</div>
      <ul className="flex flex-col gap-2">
        {MOTION_ELEMENTS.map((el) => (
          <li
            key={el.id}
            className="flex items-center justify-between rounded border border-slate-800 bg-slate-900 p-2"
          >
            <div>
              <div className="font-medium text-slate-100">{el.name}</div>
              <div className="text-[11px] text-slate-400">{el.description}</div>
            </div>
            <button
              type="button"
              onClick={() => onInsert(el)}
              className="rounded bg-cyan-700 px-2.5 py-1 font-medium text-white hover:bg-cyan-600"
            >
              Insert
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
