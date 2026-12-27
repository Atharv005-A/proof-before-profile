type ResultRow = {
  public_code: string;
  task_id: string;
  final_score: number;
  tests_passed: number;
  tests_total: number;
  content_hash: string;
  shortlisted: boolean;
  integrity_flagged: boolean;
  created_at: string;
};

/** Explicit projection: personal information never leaves the employer workspace. */
export function projectATSResults(rows: ResultRow[], ownedTaskIds: string[]) {
  const owned = new Set(ownedTaskIds);
  return rows.filter(row => owned.has(row.task_id)).map(row => ({
    candidateCode: row.public_code,
    taskId: row.task_id,
    score: row.final_score,
    testsPassed: row.tests_passed,
    testsTotal: row.tests_total,
    codeFingerprint: row.content_hash,
    shortlisted: row.shortlisted,
    integrityFlagged: row.integrity_flagged,
    createdAt: row.created_at,
  }));
}
