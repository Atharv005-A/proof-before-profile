import { createFileRoute } from '@tanstack/react-router';
import { projectATSResults } from '@/lib/ats-results';
export const Route=createFileRoute('/api/public/v1/results')({server:{handlers:{GET:async({request})=>{
 const key=request.headers.get('authorization')?.replace(/^Bearer /,'')??'';if(!/^sp_[a-f0-9]{64}$/.test(key))return Response.json({error:'Unauthorized'},{status:401});
 const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key)))].map(b=>b.toString(16).padStart(2,'0')).join('');const{supabaseAdmin}=await import('@/integrations/supabase/client.server');const{data:credential}=await supabaseAdmin.from('employer_api_keys').select('employer_id').eq('key_hash',hash).eq('revoked',false).maybeSingle();if(!credential)return Response.json({error:'Unauthorized'},{status:401});
 const {data:tasks}=await supabaseAdmin.from('assessment_tasks').select('id').eq('employer_id',credential.employer_id).limit(100);const{data:rows,error}=await supabaseAdmin.from('submissions').select('id,public_code,task_id,final_score,shortlisted,identity_revealed_at,integrity_flagged,review_decision,created_at').in('task_id',(tasks??[]).map(t=>t.id)).order('created_at',{ascending:false}).limit(100);if(error)return Response.json({error:'Results unavailable'},{status:503});
 return Response.json({results:projectATSResults(rows??[],(tasks??[]).map(t=>t.id)),limit:100},{headers:{'Cache-Control':'no-store'}});
 }}}});
