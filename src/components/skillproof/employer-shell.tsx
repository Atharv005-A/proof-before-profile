import { Link, useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { KeyRound, Plus, BarChart3, ClipboardCheck, EyeOff, LogOut, Scale, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Brand } from './brand';
export function EmployerShell({ children }: { children: ReactNode }) {
  const client = useQueryClient(); const navigate = useNavigate();
  return <div className="min-h-screen bg-background"><header className="border-b border-border bg-card"><div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8"><Brand/><div className="flex items-center gap-4"><span className="hidden items-center gap-2 text-xs font-medium text-proof sm:flex"><ShieldCheck className="size-4"/> Blind by design</span><Button size="icon" variant="ghost" title="Sign out" aria-label="Sign out" onClick={async () => { await client.cancelQueries(); client.clear(); await supabase.auth.signOut(); await navigate({ to: '/auth', replace: true }); }}><LogOut/></Button></div></div></header><div className="mx-auto max-w-7xl px-4 sm:px-8"><nav className="flex gap-1 overflow-x-auto border-b border-border py-3" aria-label="Employer navigation">{([{to:'/employer/tasks',label:'Assessment studio',Icon:Plus},{ to:'/employer',label:'Candidates',Icon:EyeOff },{to:'/employer/delta',label:'Pedigree delta',Icon:Scale},{to:'/employer/review',label:'Review queue',Icon:ClipboardCheck},{to:'/employer/audit',label:'Bias audit',Icon:BarChart3},{to:'/employer/connections',label:'Connections',Icon:KeyRound}] as const).map(({to,label,Icon}) => <Button asChild variant="ghost" key={to} className="shrink-0"><Link to={to} activeOptions={{exact:true}} activeProps={{className:'bg-secondary text-foreground'}}><Icon/>{label}</Link></Button>)}</nav>{children}</div></div>;
}
