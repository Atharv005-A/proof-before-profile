import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { rankCandidates } from './scoring';
export const getEmployerInsights = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { listForEmployer, biasAudit } = await import('./skillproof.server');
  const rows = await listForEmployer(context.supabase);
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const [audit, identities, log, profile] = await Promise.all([
    biasAudit(rows.map(r=>r.id)),
    supabaseAdmin.from('candidate_identities').select('submission_id,college_tier').in('submission_id', rows.map(r => r.id)),
    context.supabase.from('reveal_logs').select('id,submission_id,revealed_at').order('revealed_at', { ascending: false }).limit(100),
    context.supabase.from('profiles').select('display_name,company').eq('id', context.userId).maybeSingle(),
  ]);
  const tiers = new Map((identities.data ?? []).map(i => [i.submission_id, i.college_tier]));
  const legacy = [...rows].sort((a,b) => (tiers.get(a.id) ?? 3) - (tiers.get(b.id) ?? 3) || a.publicCode.localeCompare(b.publicCode));
  const blind = rankCandidates(rows);
  return { audit, profile: profile.data, delta: legacy.map((r,i) => ({ id: r.id, publicCode: r.publicCode, legacyRank: i+1, blindRank: blind.findIndex(b => b.id === r.id)+1 })), logs: (log.data ?? []).map(l => ({ ...l, publicCode: rows.find(r => r.id === l.submission_id)?.publicCode ?? 'Unknown' })), languages: [...new Set(rows.map(r => r.language))].map(language => { const group = rows.filter(r => r.language === language && r.reviewDecision !== 'confirmed'); return { language, count: group.length, mean: group.length ? Math.round(group.reduce((sum,r) => sum+r.finalScore,0)/group.length) : 0, passRate: group.length ? Math.round(group.filter(r => r.finalScore >= 70).length*100/group.length) : 0 }; }) };
});
