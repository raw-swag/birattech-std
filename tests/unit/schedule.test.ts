import { describe, expect, it } from 'vitest';
import {
  detectScheduleConflicts,
  transitionApproval,
  type ScheduledPost,
} from '@shared/schedule/model';

describe('Schedule & approval workflow', () => {
  it('enforces approval before publishing', () => {
    const post: ScheduledPost = {
      id: 's1',
      projectId: 'p1',
      title: 'Reel 1',
      scheduledAtIso: '2026-12-21T10:00:00Z',
      status: 'draft',
    };

    expect(() => transitionApproval(post, 'published')).toThrow(/must be approved/);

    const pending = transitionApproval(post, 'pending_approval');
    const approved = transitionApproval(pending, 'approved', 'Looks great');
    const published = transitionApproval(approved, 'published');
    expect(published.status).toBe('published');
  });

  it('detects scheduling conflicts within 30 minutes', () => {
    const posts: ScheduledPost[] = [
      { id: '1', projectId: 'p1', title: 'A', scheduledAtIso: '2026-12-21T10:00:00Z', status: 'approved' },
      { id: '2', projectId: 'p2', title: 'B', scheduledAtIso: '2026-12-21T10:15:00Z', status: 'approved' },
      { id: '3', projectId: 'p3', title: 'C', scheduledAtIso: '2026-12-21T12:00:00Z', status: 'approved' },
    ];

    const conflicts = detectScheduleConflicts(posts, 30);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]?.[0].id).toBe('1');
    expect(conflicts[0]?.[1].id).toBe('2');
  });
});
