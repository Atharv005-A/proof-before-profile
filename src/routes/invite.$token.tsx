import { createFileRoute,notFound } from '@tanstack/react-router';
import { getInvitedTask } from '@/lib/invitations.functions';
import { invitationTokenSchema } from '@/lib/invitations';
import { CandidateAssessment } from '@/components/skillproof/candidate-assessment';
import { SiteHeader } from '@/components/skillproof/brand';
import { pageHead } from '@/lib/employer';
export const Route=createFileRoute('/invite/$token')({
 head:()=>({meta:[...pageHead('Your assigned assessment','Open your private SkillProof assessment invitation.').meta,{name:'referrer',content:'no-referrer'}]}),
 loader:async({params})=>{if(!invitationTokenSchema.safeParse(params.token).success)throw notFound();const invite=await getInvitedTask({data:{token:params.token}});if(!invite)throw notFound();return invite;},
 staleTime:0,gcTime:0,
 component:InvitedAssessment,
 notFoundComponent:()=> <><SiteHeader/><main className="mx-auto max-w-xl px-6 py-16"><h1 className="text-3xl">Invitation unavailable</h1><p className="mt-4 text-muted-foreground">This link has expired, was revoked, has already been submitted, or is incorrect. Ask your employer for a new invitation.</p></main></>,
 errorComponent:()=> <main className="mx-auto max-w-xl p-10"><h1 className="text-3xl">Could not check your invitation</h1><p className="mt-4">Please reload and try again. Your assessment has not started.</p></main>,
});
function InvitedAssessment(){const data=Route.useLoaderData();const {token}=Route.useParams();return <><SiteHeader/><div className="mx-auto max-w-6xl px-6 pt-6"><p className="rounded-md border border-border bg-proof-soft p-4 text-sm">Private invitation · One submission · Expires {new Date(data.expiresAt).toLocaleDateString('en-GB',{timeZone:'UTC'})}. Keep this link private; it grants access to your assigned test.</p></div><CandidateAssessment task={data.task} invitation={{token,email:data.email}}/></>;}
