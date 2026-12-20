import { useState } from 'react';
import { BUILTIN_TEMPLATES } from '@shared/timeline/template/builtins';
import { TEMPLATE_CATEGORIES, type TemplateCategory, type TemplateDefinition } from '@shared/schemas/template';

interface TemplateBrowserProps {
  templates?: TemplateDefinition[];
  onApply: (template: TemplateDefinition, variantId?: string) => void;
}

export function TemplateBrowser({
  templates = BUILTIN_TEMPLATES,
  onApply,
}: TemplateBrowserProps) {
  const [category, setCategory] = useState<TemplateCategory | 'all'>('all');

  const filtered =
    category === 'all' ? templates : templates.filter((t) => t.category === category);

  return (
    <div className="flex flex-col gap-3 p-4 text-xs text-slate-200">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-100">Templates</h2>
        <select
          aria-label="Filter template category"
          value={category}
          onChange={(e) => setCategory(e.target.value as TemplateCategory | 'all')}
          className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200"
        >
          <option value="all">All categories ({templates.length})</option>
          {TEMPLATE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded border border-slate-800 bg-slate-900/50 p-6 text-center text-slate-400">
          No templates match this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded border border-slate-800 bg-slate-900 p-3"
            >
              <div>
                <div className="text-[10px] uppercase tracking-wider text-cyan-400">
                  {tpl.category}
                </div>
                <div className="mt-0.5 font-semibold text-slate-100">{tpl.name}</div>
                <p className="mt-1 text-slate-400">{tpl.description}</p>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">{tpl.slots.length} slots</span>
                <button
                  type="button"
                  onClick={() => onApply(tpl, tpl.variants[0]?.id)}
                  className="rounded bg-cyan-700 px-2.5 py-1 font-medium text-white hover:bg-cyan-600"
                >
                  Use Template
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
