export interface WorkflowSlot {
  nodeId: string;
  input: string;
  type: 'text' | 'number';
}

export interface WorkflowTemplate {
  id: string;
  apiJson: Record<string, { inputs?: Record<string, unknown>; class_type?: string }>;
  slots: WorkflowSlot[];
}

/**
 * Substitutes declared workflow slots by nodeId/input path (safe against JSON injection).
 */
export function substituteWorkflowSlots(
  template: WorkflowTemplate,
  values: Record<string, string | number>,
): Record<string, { inputs?: Record<string, unknown>; class_type?: string }> {
  const cloned = structuredClone(template.apiJson);
  for (const slot of template.slots) {
    const val = values[`${slot.nodeId}.${slot.input}`];
    if (val === undefined) continue;
    const node = cloned[slot.nodeId];
    if (!node) {
      throw new Error(`Workflow node not found: ${slot.nodeId}`);
    }
    if (!node.inputs) node.inputs = {};
    node.inputs[slot.input] = val;
  }
  return cloned;
}

export class ComfyUiAdapter {
  private readonly baseUrl: string;

  constructor(baseUrl = 'http://127.0.0.1:8188') {
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  async checkHealth(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/system_stats`);
      return res.ok;
    } catch {
      return false;
    }
  }

  async queuePrompt(prompt: Record<string, unknown>): Promise<{ prompt_id: string }> {
    const res = await fetch(`${this.baseUrl}/prompt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });
    if (!res.ok) {
      throw new Error(`ComfyUI error: ${res.status}`);
    }
    return (await res.json()) as { prompt_id: string };
  }
}
