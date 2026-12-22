import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { hashInvitation, invitationState, invitationMatches } from './invitations';
export async function loadInvitation(token:string) {
 const {data,error}=await supabaseAdmin.from('assessment_invitations').select('id,task_id,email,revoked,submission_id,expires_at,employer_id').eq('token_hash',await hashInvitation(token)).maybeSingle();
 if(error)throw new Error('Could not check the invitation.');
 if(!data||invitationState(data)!=='pending')return null;
 return data;
}
export async function validateInvitation(token:string,taskId:string,email:string){
 const inv=await loadInvitation(token);
 if(!inv||!invitationMatches(inv,taskId,email))throw new Error('Invitation unavailable or candidate email does not match.');
 return inv;
}
