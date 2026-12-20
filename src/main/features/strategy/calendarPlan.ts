import { createId } from '@shared/ids';
import type { Db } from '../../db/client';

export function createCalendarDraft(
  db: Db,
  name: string,
  rangeStart: number,
  rangeEnd: number,
  ideaIds: string[],
): string {
  const id = createId();
  const items = ideaIds.map((ideaId, idx) => ({
    ideaId,
    slotIndex: idx,
  }));
  db.prepare(
    'INSERT INTO content_calendar_plans (id, name, range_start, range_end, items) VALUES (?, ?, ?, ?, ?)',
  ).run(id, name, rangeStart, rangeEnd, JSON.stringify(items));
  return id;
}
