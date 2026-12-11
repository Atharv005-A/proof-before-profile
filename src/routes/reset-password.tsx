import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Brand } from '@/components/skillproof/brand';
import { supabase } from '@/integrations/supabase/client';
import { pageHead } from '@/lib/employer';
export const Route=createFileRoute('/reset-password')({head:()=>pageHead('Reset password','Set a new password for your SkillProof employer account.'),component:Reset});
function Reset(){const navigate=useNavigate();const [recovery,setRecovery]=useState(false);const [message,setMessage]=useState('');const [busy,setBusy]=useState(false);useEffect(()=>{setRecovery(window.location.hash.includes('type=recovery'));},[]);async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);const password=String(new FormData(e.currentTarget).get('password'));const{error}=await supabase.auth.updateUser({password});setBusy(false);if(error)setMessage(error.message);else await navigate({to:'/employer'});}return <main className="mx-auto max-w-md px-6 py-12"><Brand/><h1 className="mt-10 text-3xl">New password</h1>{recovery?<form className="mt-6 space-y-4" onSubmit={submit}><label className="block text-sm">Password<Input className="mt-2" type="password" name="password" required minLength={8} autoComplete="new-password"/></label><Button type="submit" disabled={busy}>Save password</Button></form>:<p className="mt-5 text-muted-foreground">Open this page from the password reset link in your email.</p>}{message&&<p role="alert">{message}</p>}</main>;}
