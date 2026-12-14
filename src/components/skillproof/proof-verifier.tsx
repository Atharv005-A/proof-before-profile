import { useState } from 'react';
import { Fingerprint } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { fingerprint } from '@/lib/proof-fingerprint';
export function ProofVerifier({hash}:{hash:string}){const[code,setCode]=useState('');const[message,setMessage]=useState('');return <section className="mt-8"><h2 className="text-xl">Verify the original work</h2><label className="mt-3 block text-sm">Submitted code<Textarea className="mt-2 min-h-28 bg-card font-mono text-xs" value={code} maxLength={20000} onChange={e=>{setCode(e.target.value);setMessage('');}}/></label><Button variant="outline" className="mt-3" disabled={!code} onClick={async()=>setMessage(await fingerprint(code)===hash?'Match — this code is identical to the submitted work.':'No match — this code differs from the submitted work.')}><Fingerprint/>Check fingerprint</Button>{message&&<p role="status" className="mt-3 text-sm">{message}</p>}</section>;}
