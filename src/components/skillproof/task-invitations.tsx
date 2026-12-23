import { useState } from 'react';
import { useMutation,useQuery,useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Copy,Lock,UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createInvitation,listInvitations,revokeInvitation,setInvitationAccess } from '@/lib/invitations.functions';
import { invitationEmailSchema,invitationState } from '@/lib/invitations';
export function TaskInvitations({taskId}:{taskId:string}){
 const client=useQueryClient();const list=useServerFn(listInvitations);const create=useServerFn(createInvitation);const revoke=useServerFn(revokeInvitation);const access=useServerFn(setInvitationAccess);
 const [desiredAccess,setDesiredAccess]=useState<boolean|null>(null);const [email,setEmail]=useState('');const [days,setDays]=useState(7);const [issued,setIssued]=useState<{token:string;email:string;expiresAt:string}|null>(null);
 const key=['invitations',taskId];const query=useQuery({queryKey:key,queryFn:()=>list({data:{taskId}})});
 const refresh=()=>{void client.invalidateQueries({queryKey:key});void client.invalidateQueries({queryKey:['public-task',taskId]});};
 const fail=(e:Error)=>toast.error(e.message);
 const creation=useMutation({mutationFn:create,onSuccess:result=>{setIssued(result);setEmail('');refresh();},onError:fail});
 const revocation=useMutation({mutationFn:revoke,onSuccess:()=>{setIssued(null);refresh();},onError:fail});
 const protection=useMutation({mutationFn:access,onSuccess:async()=>{await client.invalidateQueries({queryKey:key});void client.invalidateQueries({queryKey:['public-task',taskId]});setDesiredAccess(null);},onError:e=>{setDesiredAccess(null);fail(e);}});
 async function copy(){if(!issued)return;try{await navigator.clipboard.writeText(`${window.location.origin}/invite/${issued.token}`);toast.success('Private invitation link copied');}catch{toast.error('Could not copy. Select the invitation link below.');}}
 return <section aria-label="Candidate invitations" className="mt-8 rounded-lg border border-border bg-card p-5 sm:p-6"><div className="flex items-center gap-3"><UserPlus className="size-5 text-proof"/><h2 className="text-2xl">Candidate invitations</h2></div><p className="mt-2 text-sm text-muted-foreground">Assign this assessment to one candidate with a private link. No candidate account needed. Links grant access, not verified identity.</p>
 {query.isPending?<p role="status" className="mt-4 text-sm">Loading invitations…</p>:query.error?<p role="alert" className="mt-4 text-sm text-destructive">{query.error.message}</p>:query.data&&<>
 <label className="mt-5 flex items-start gap-3 text-sm"><input type="checkbox" checked={desiredAccess??query.data.task.invitation_required} disabled={protection.isPending} onChange={e=>{setDesiredAccess(e.target.checked);protection.mutate({data:{taskId,required:e.target.checked}});}} className="mt-1"/><span><strong className="block">Require a private invitation</strong><span className="mt-1 block text-muted-foreground">When enabled, the open assessment link cannot start or submit this test.</span></span></label>
 <form className="mt-5 flex flex-wrap items-end gap-3" onSubmit={e=>{e.preventDefault();const parsed=invitationEmailSchema.safeParse(email.trim());if(!parsed.success){toast.error('Enter a valid candidate email.');return;}creation.mutate({data:{taskId,email:parsed.data,days}});}}><label className="min-w-0 flex-1 text-sm">Candidate email<Input type="email" required maxLength={200} value={email} onChange={e=>setEmail(e.target.value)} className="mt-2"/></label><label className="text-sm">Valid for (days)<Input type="number" min={1} max={30} required value={days} onChange={e=>setDays(Number(e.target.value))} className="mt-2 w-24"/></label><Button type="submit" disabled={creation.isPending||!query.data.task.published}><UserPlus/>{creation.isPending?'Creating…':'Create invitation'}</Button></form>
 {!query.data.task.published&&<p className="mt-3 text-sm text-muted-foreground">Publish the assessment first.</p>}
 {issued&&<div role="status" className="mt-5 rounded-md border border-border bg-proof-soft p-4"><p className="flex items-center gap-2 text-sm font-medium"><Lock className="size-4"/>Invitation created for {issued.email}</p><p className="mt-2 text-xs text-muted-foreground">Copy now — the secret link is shown only here. Expires {new Date(issued.expiresAt).toLocaleDateString()}.</p><Input aria-label="Private invitation link" readOnly value={typeof window==='undefined'?'':`${window.location.origin}/invite/${issued.token}`} className="mt-3 font-mono text-xs"/><Button variant="outline" className="mt-3" onClick={()=>void copy()}><Copy/>Copy invitation link</Button></div>}
 <p className="mt-4 text-xs text-muted-foreground">Share the link yourself with the intended candidate. Automatic email delivery is not configured. Showing the latest 100 invitations.</p>
 <ul className="mt-5 divide-y divide-border">{query.data.invitations.map(inv=><li key={inv.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="break-all text-sm">{inv.email}</p><p className="mt-1 text-xs text-muted-foreground">{invitationState(inv)} · Expires {new Date(inv.expires_at).toLocaleDateString()}</p></div>{invitationState(inv)==='pending'&&<Button variant="outline" size="sm" disabled={revocation.isPending} onClick={()=>revocation.mutate({data:{id:inv.id}})}>Revoke invitation</Button>}</li>)}</ul>{query.data.invitations.length===0&&<p className="mt-4 text-sm text-muted-foreground">No candidates invited yet.</p>}
 </>}
 </section>;
}
