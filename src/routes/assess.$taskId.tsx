import { createFileRoute, notFound } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { getPublicTask } from '@/lib/tasks.functions';
import { CandidateAssessment } from '@/components/skillproof/candidate-assessment';
import { SiteHeader } from '@/components/skillproof/brand';
import { pageHead } from '@/lib/employer';
const taskQuery=(id:string)=>queryOptions({queryKey:['public-task',id],queryFn:async()=>{const t=await getPublicTask({data:{id}});if(!t)throw notFound();return t;}});
export const Route=createFileRoute('/assess/$taskId')({head:()=>pageHead('Role assessment','Complete a practical role-specific SkillProof assessment.'),loader:({context,params})=>context.queryClient.ensureQueryData(taskQuery(params.taskId)),component:Assessment,notFoundComponent:()=> <main className="mx-auto max-w-xl p-10"><h1 className="text-3xl">Assessment unavailable</h1><p className="mt-4">This task is unpublished, requires a private invitation, or the link is incorrect. Open the invitation your employer sent you.</p></main>});
function Assessment(){const{taskId}=Route.useParams();const{data}=useSuspenseQuery(taskQuery(taskId));return <><SiteHeader/><CandidateAssessment task={data}/></>;}
