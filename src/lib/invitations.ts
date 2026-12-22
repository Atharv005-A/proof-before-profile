import { z } from 'zod';
export const invitationTokenSchema=z.string().regex(/^[a-f0-9]{64}$/);
export const invitationEmailSchema=z.email().max(200).transform(email=>email.trim().toLowerCase());
export type InvitationState='pending'|'completed'|'revoked'|'expired';
export function invitationState(inv:{revoked:boolean;submission_id:string|null;expires_at:string},now=Date.now()):InvitationState {
  if(inv.submission_id)return 'completed';
  if(inv.revoked)return 'revoked';
  if(new Date(inv.expires_at).getTime()<=now)return 'expired';
  return 'pending';
}
export function invitationMatches(inv:{task_id:string;email:string;revoked:boolean;submission_id:string|null;expires_at:string},taskId:string,email:string,now=Date.now()) {
  return invitationState(inv,now)==='pending'&&inv.task_id===taskId&&inv.email===email.trim().toLowerCase();
}
export async function hashInvitation(token:string){
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
}
export function newInvitationToken(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');}
