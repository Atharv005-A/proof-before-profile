import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
export function EmployerProfile(){const client=useQueryClient();const [busy,setBusy]=useState(false);return <form className="mt-6 grid gap-3 border-y border-border py-5 sm:grid-cols-[1fr_1fr_auto]" onSubmit={async e=>{e.preventDefault();const form=new FormData(e.currentTarget);setBusy(true);try{const{data:{user}}=await supabase.auth.getUser();if(!user)throw new Error();const{error}=await supabase.from('profiles').upsert({id:user.id,display_name:String(form.get('name')),company:String(form.get('company'))});if(error)throw error;await client.invalidateQueries({queryKey:['employer-insights']});toast.success('Profile saved');}catch{toast.error('Could not save your profile.');}finally{setBusy(false);}}}><label className="text-xs">Your name<Input name="name" required minLength={2} maxLength={120} className="mt-1 bg-card"/></label><label className="text-xs">Company<Input name="company" required minLength={2} maxLength={120} className="mt-1 bg-card"/></label><Button className="self-end" disabled={busy}>Save profile</Button></form>;}
