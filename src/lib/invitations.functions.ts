import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { invitationEmailSchema,invitationTokenSchema,newInvitationToken,hashInvitation } from './invitations';
const taskInput=z.object({taskId:z.uuid()});
export const listInvitations=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(d=>taskInput.parse(d)).handler(async({data,context})=>{
 const {data:task}=await context.supabase.from('assessment_tasks').select('invitation_required,published').eq('id',data.taskId).eq('employer_id',context.userId).maybeSingle();
 if(!task)throw new Error('Assessment unavailable.');
 const {data:invitations,error}=await context.supabase.from('assessment_invitations').select('id,email,expires_at,revoked,submission_id,created_at').eq('task_id',data.taskId).eq('employer_id',context.userId).order('created_at',{ascending:false}).order('id').limit(100);
 if(error)throw new Error('Could not load invitations.');return {task,invitations:invitations??[]};
});
export const createInvitation=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({taskId:z.uuid(),email:invitationEmailSchema,days:z.number().int().min(1).max(30)}).parse(d)).handler(async({data,context})=>{
 const {data:task}=await context.supabase.from('assessment_tasks').select('id').eq('id',data.taskId).eq('employer_id',context.userId).eq('published',true).maybeSingle();if(!task)throw new Error('Publish your own assessment before inviting candidates.');
 const token=newInvitationToken();const expiresAt=new Date(Date.now()+data.days*86400000).toISOString();
 const {error}=await context.supabase.from('assessment_invitations').insert({task_id:data.taskId,employer_id:context.userId,email:data.email,token_hash:await hashInvitation(token),expires_at:expiresAt});
 if(error)throw new Error('Could not create invitation.');return {token,email:data.email,expiresAt};
});
export const revokeInvitation=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({id:z.uuid()}).parse(d)).handler(async({data,context})=>{
 const {data:row,error}=await context.supabase.from('assessment_invitations').update({revoked:true}).eq('id',data.id).eq('employer_id',context.userId).is('submission_id',null).select('id').maybeSingle();if(error||!row)throw new Error('Invitation cannot be revoked.');return {ok:true};
});
export const setInvitationAccess=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({taskId:z.uuid(),required:z.boolean()}).parse(d)).handler(async({data,context})=>{
 const {data:row,error}=await context.supabase.from('assessment_tasks').update({invitation_required:data.required}).eq('id',data.taskId).eq('employer_id',context.userId).select('id').maybeSingle();if(error||!row)throw new Error('Could not change assessment access.');return {ok:true};
});
export const getInvitedTask=createServerFn({method:'POST'}).inputValidator(d=>z.object({token:invitationTokenSchema}).parse(d)).handler(async({data})=>{
 const {setResponseHeader}=await import('@tanstack/react-start/server');setResponseHeader('Cache-Control','no-store');
 const {loadInvitation}=await import('./invitations.server');const inv=await loadInvitation(data.token);if(!inv)return null;
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data:row}=await supabaseAdmin.from('assessment_tasks').select('*').eq('id',inv.task_id).eq('employer_id',inv.employer_id).eq('published',true).maybeSingle();if(!row)return null;
 const {taskDraftSchema}=await import('./assessment-task');const task=taskDraftSchema.parse({title:row.title,brief:row.brief,starterCode:row.starter_code,functionName:row.function_name,workspace:row.workspace,codeLanguage:row.code_language,proctoring:row.proctoring,tests:row.tests,rubric:row.rubric});
 return {task:{...task,id:row.id,published:true,jobDescription:'',calibrationCode:'',calibrationScore:null},email:inv.email,expiresAt:inv.expires_at};
});
