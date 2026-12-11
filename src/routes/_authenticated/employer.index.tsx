import { createFileRoute } from '@tanstack/react-router';
import { submissionsQuery, insightsQuery, pageHead } from '@/lib/employer';
import { EmployerCandidates } from '@/components/skillproof/employer-candidates';
export const Route=createFileRoute('/_authenticated/employer/')({head:()=>pageHead('Blind talent ranking','Review evidence, shortlist candidates and reveal identity on merit.'),loader:async({context})=>{await Promise.all([context.queryClient.ensureQueryData(submissionsQuery),context.queryClient.ensureQueryData(insightsQuery)]);},component:EmployerCandidates});
