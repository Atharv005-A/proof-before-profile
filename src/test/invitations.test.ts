import { describe,it,expect } from 'vitest';
import { invitationState,invitationMatches,newInvitationToken,hashInvitation,invitationTokenSchema } from '../lib/invitations';
const now=Date.parse('2026-12-22T12:00:00Z');
const inv={task_id:'role-a',email:'candidate@example.com',revoked:false,submission_id:null,expires_at:'2026-12-23T12:00:00Z'};
describe('candidate invitations',()=>{
 it('only accepts the assigned role and email',()=>{expect(invitationMatches(inv,'role-a','Candidate@Example.com',now)).toBe(true);expect(invitationMatches(inv,'role-b',inv.email,now)).toBe(false);expect(invitationMatches(inv,'role-a','other@example.com',now)).toBe(false);});
 it('rejects expired links including the deadline',()=>{expect(invitationMatches(inv,'role-a',inv.email,Date.parse(inv.expires_at))).toBe(false);expect(invitationState(inv,Date.parse(inv.expires_at))).toBe('expired');});
 it('rejects revoked invitations',()=>{expect(invitationMatches({...inv,revoked:true},'role-a',inv.email,now)).toBe(false);});
 it('rejects a second submission',()=>{expect(invitationMatches({...inv,submission_id:'saved'},'role-a',inv.email,now)).toBe(false);expect(invitationState({...inv,submission_id:'saved'},now)).toBe('completed');});
 it('creates random 256-bit tokens and stores only their digest',async()=>{const a=newInvitationToken(),b=newInvitationToken();expect(invitationTokenSchema.safeParse(a).success).toBe(true);expect(a).not.toBe(b);expect(await hashInvitation(a)).not.toBe(a);expect(await hashInvitation(a)).toBe(await hashInvitation(a));});
});
