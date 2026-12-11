import { queryOptions } from '@tanstack/react-query';
import { listSubmissions } from './skillproof.functions';
import { getEmployerInsights } from './employer.functions';
export const submissionsQuery = queryOptions({ queryKey: ['submissions'], queryFn: () => listSubmissions() });
export const insightsQuery = queryOptions({ queryKey: ['employer-insights'], queryFn: () => getEmployerInsights() });
export function pageHead(title: string, description: string) {
  return { meta: [{ title: `${title} — SkillProof` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} — SkillProof` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }, { name: 'robots', content: 'noindex' }] };
}
