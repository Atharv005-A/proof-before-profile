import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { reportSchema } from './proctoring';
export const getProctorEvidence=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).inputValidator(d=>z.object({id:z.uuid()}).parse(d)).handler(async({data,context})=>{
 const {data:row,error}=await context.supabase.from('submissions').select('id,proctoring').eq('id',data.id).maybeSingle();
 if(error||!row)throw new Error('Assessment unavailable.');const parsed=reportSchema.safeParse(row.proctoring);if(!parsed.success)return [];
 const paths=parsed.data.alerts.flatMap(a=>a.snapshot&&a.snapshot.startsWith(`${data.id}/`)?[a.snapshot]:[]).slice(0,8);
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');const results:{path:string;url:string}[]=[];
 for(const path of paths){const {data:link,error}=await supabaseAdmin.storage.from('proctoring-evidence').createSignedUrl(path,120);if(error)throw new Error('Could not load private evidence.');if(link)results.push({path,url:link.signedUrl});}
 return results;
});
