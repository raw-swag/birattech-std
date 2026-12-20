import type { TimelineProject } from './model';
import { applyOp, type TimelineOp } from './ops';

interface HistoryEntry {
  op: TimelineOp;
  inverse: TimelineOp;
  coalesceKey?: string | undefined;
}

export class TimelineHistory {
  private undoStack: HistoryEntry[] = [];
  private redoStack: HistoryEntry[] = [];

  canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  execute(project: TimelineProject, op: TimelineOp, coalesceKey?: string): TimelineProject {
    const { project: next, inverse } = applyOp(project, op);
    this.redoStack = [];

    const top = this.undoStack[this.undoStack.length - 1];
    if (coalesceKey && top?.coalesceKey === coalesceKey) {
      this.undoStack[this.undoStack.length - 1] = {
        op,
        inverse: top.inverse,
        coalesceKey,
      };
    } else {
      this.undoStack.push({ op, inverse, coalesceKey });
    }
    return next;
  }

  undo(project: TimelineProject): TimelineProject {
    const entry = this.undoStack.pop();
    if (!entry) return project;
    const { project: prev } = applyOp(project, entry.inverse);
    this.redoStack.push(entry);
    return prev;
  }

  redo(project: TimelineProject): TimelineProject {
    const entry = this.redoStack.pop();
    if (!entry) return project;
    const { project: next } = applyOp(project, entry.op);
    this.undoStack.push(entry);
    return next;
  }
}
