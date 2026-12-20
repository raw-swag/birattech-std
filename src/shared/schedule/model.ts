export type ApprovalStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'published';

export interface ScheduledPost {
  id: string;
  projectId: string;
  title: string;
  scheduledAtIso: string;
  status: ApprovalStatus;
  reviewerNote?: string;
}

export function transitionApproval(
  post: ScheduledPost,
  nextStatus: ApprovalStatus,
  reviewerNote?: string,
): ScheduledPost {
  if (post.status === 'published') {
    throw new Error('Cannot change status of an already published post');
  }
  if (nextStatus === 'published' && post.status !== 'approved') {
    throw new Error('Post must be approved before publishing');
  }
  return {
    ...post,
    status: nextStatus,
    ...(reviewerNote !== undefined ? { reviewerNote } : {}),
  };
}

export function detectScheduleConflicts(
  posts: ScheduledPost[],
  minGapMinutes = 30,
): Array<[ScheduledPost, ScheduledPost]> {
  const sorted = [...posts].sort(
    (a, b) => new Date(a.scheduledAtIso).getTime() - new Date(b.scheduledAtIso).getTime(),
  );
  const conflicts: Array<[ScheduledPost, ScheduledPost]> = [];
  const minGapMs = minGapMinutes * 60_000;

  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i]!;
    const b = sorted[i + 1]!;
    const diff = new Date(b.scheduledAtIso).getTime() - new Date(a.scheduledAtIso).getTime();
    if (diff < minGapMs) {
      conflicts.push([a, b]);
    }
  }
  return conflicts;
}
