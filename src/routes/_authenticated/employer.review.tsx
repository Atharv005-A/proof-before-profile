import { createFileRoute } from '@tanstack/react-router';
import { submissionsQuery, insightsQuery, pageHead } from '@/lib/employer';
import { EmployerCandidates } from '@/components/skillproof/employer-candidates';
export const Route=createFileRoute('/_authenticated/employer/review')({head:()=>pageHead('Human review queue','Review flagged assessments with full process evidence.'),loader:async({context})=>{await Promise.all([context.queryClient.ensureQueryData(submissionsQuery),context.queryClient.ensureQueryData(insightsQuery)]);},component:()=> <EmployerCandidates reviewOnly/>});
