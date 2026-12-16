import { describe, expect, it } from 'vitest';
import { projectATSResults } from '@/lib/ats-results';

const owned = {
  public_code: 'SP-OWN123', task_id: 'owned-task', final_score: 90,
  shortlisted: true, integrity_flagged: false, created_at: '2026-12-16T00:00:00Z',
};

describe('ATS privacy', () => {
  it('returns results only from tasks owned by the employer', () => {
    const other = { ...owned, public_code: 'SP-OTHER1', task_id: 'other-task' };
    expect(projectATSResults([owned, other], ['owned-task']).map(row => row.candidateCode)).toEqual(['SP-OWN123']);
  });
  it('does not export personal information even for revealed candidates', () => {
    const revealed = { ...owned, full_name: 'Private Candidate', college: 'Private College', identity_revealed_at: '2026-12-16T01:00:00Z' };
    expect(projectATSResults([revealed], ['owned-task'])).toEqual([{
      candidateCode: 'SP-OWN123', taskId: 'owned-task', score: 90,
      shortlisted: true, integrityFlagged: false, createdAt: '2026-12-16T00:00:00Z',
    }]);
  });
});