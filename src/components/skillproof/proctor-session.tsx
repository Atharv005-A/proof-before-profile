import { useEffect,useRef,useState } from 'react';
import { Camera,ShieldCheck,Monitor,Mic,Maximize2,AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CHECKS,CHECK_LABELS,canStartProctoring,emptyReport,MAX_SNAPSHOTS,type ProctorCheck,type ProctorReport,type ProctorSettings,type ProctorAlert } from '@/lib/proctoring';
import { mediaPermissionError,screenSurfaceAllowed } from '@/lib/proctor/media-permissions';
type Snapshot={index:number;jpeg:string};
export function ProctorSession({active,settings,onReady,onReport,onWarning}:{active:boolean;settings:ProctorSettings;onReady:()=>void;onReport:(report:ProctorReport,snapshots:Snapshot[])=>void;onWarning:(detail:string)=>void}) {
 const [report,setReport]=useState<ProctorReport>(emptyReport);const current=useRef(report);const [busy,setBusy]=useState(false);const [preparing,setPreparing]=useState('');const [error,setError]=useState('');const audioContext=useRef<AudioContext|null>(null);const [embedded,setEmbedded]=useState(false);
 const video=useRef<HTMLVideoElement>(null);const camera=useRef<MediaStream|null>(null);const microphone=useRef<MediaStream|null>(null);const screen=useRef<MediaStream|null>(null);const vision=useRef<Awaited<ReturnType<typeof import('@/lib/proctor/vision').loadVision>>|null>(null);const snapshots=useRef<Snapshot[]>([]);const mounted=useRef(true);const started=useRef(0);const [fullscreen,setFullscreen]=useState(true);
 function update(next:ProctorReport){current.current=next;setReport(next);onReport(next,snapshots.current);}
 function status(k:ProctorCheck,value:ProctorReport['statuses'][ProctorCheck]){update({...current.current,statuses:{...current.current.statuses,[k]:value}});}
 function alert(kind:ProctorAlert['kind'],detail:string,durationMs=0,jpeg?:string|null){if(!mounted.current||current.current.alerts.length>=200)return;const index=current.current.alerts.length;if(jpeg&&snapshots.current.length<MAX_SNAPSHOTS)snapshots.current.push({index,jpeg});update({...current.current,alerts:[...current.current.alerts,{kind,detail,durationMs,t:Math.round(performance.now()-started.current)}]});onWarning(detail);}
 useEffect(()=>{mounted.current=true;setEmbedded(window.self!==window.top);return()=>{mounted.current=false;camera.current?.getTracks().forEach(t=>t.stop());microphone.current?.getTracks().forEach(t=>t.stop());screen.current?.getTracks().forEach(t=>t.stop());void audioContext.current?.close();vision.current?.objects.dispose();vision.current?.face?.close();};},[]);
 async function enable(k:ProctorCheck){setBusy(true);setError('');setPreparing(`Waiting for ${CHECK_LABELS[k]} permission…`);try{
  if(!window.isSecureContext){status(k,'unavailable');setError('Device checks need a secure browser page. Open the HTTPS preview in its own browser tab.');return;}
  const policy=(document as Document & {featurePolicy?:{allowsFeature:(feature:string)=>boolean}}).featurePolicy;
  const feature=k==='screen'?'display-capture':k==='microphone'?'microphone':'camera';
  if(['camera','gaze','microphone','screen'].includes(k)&&policy&&!policy.allowsFeature(feature)){status(k,'unavailable');setError(`${CHECK_LABELS[k]} is blocked by this embedded preview. Open the preview in its own browser tab, then enable it there.`);return;}
  if(k==='tabs'){status(k,'active');return;}
  if(k==='fullscreen'){status(k,document.fullscreenEnabled?'active':'unavailable');return;}
  if(k==='camera'||k==='gaze'){
   if(!navigator.mediaDevices?.getUserMedia){status(k,'unavailable');setError('Camera access is not supported here. Use a current desktop browser.');return;}
   if(!camera.current?.getVideoTracks().some(t=>t.readyState==='live')){camera.current?.getTracks().forEach(t=>t.stop());camera.current=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480}},audio:false});if(!mounted.current){camera.current.getTracks().forEach(t=>t.stop());return;}if(video.current){video.current.srcObject=camera.current;await video.current.play();}}
   if(!vision.current){setPreparing('Camera connected. Loading private device checks…');try{const {loadVision}=await import('@/lib/proctor/vision');let expired=false;let timer:ReturnType<typeof setTimeout>|undefined;try{vision.current=await Promise.race([loadVision(settings.gaze!=='off').then(result=>{if(expired||!mounted.current){result.objects.dispose();result.face?.close();throw new Error('Model load cancelled');}return result;}),new Promise<never>((_,reject)=>{timer=setTimeout(()=>{expired=true;reject(new Error('Model load timed out'));},30000);})]);}finally{clearTimeout(timer);}if(!mounted.current)return;}catch{camera.current?.getTracks().forEach(t=>t.stop());camera.current=null;if(settings.camera!=='off')status('camera','unavailable');if(settings.gaze!=='off')status('gaze','unavailable');setError('Camera permission was granted, but the detection checks could not load. Check your connection and try Enable again.');return;}}
   if(settings.camera!=='off')status('camera','active');if(settings.gaze!=='off')status('gaze',vision.current.face?'active':'unavailable');
  }else if(k==='microphone'){
   if(!navigator.mediaDevices?.getUserMedia||!window.AudioContext){status(k,'unavailable');setError('Microphone checks are not supported in this browser. Try a current desktop browser.');return;}
   audioContext.current??=new AudioContext();void audioContext.current.resume().catch(()=>{});
   microphone.current?.getTracks().forEach(t=>t.stop());microphone.current=await navigator.mediaDevices.getUserMedia({audio:true});if(!mounted.current){microphone.current.getTracks().forEach(t=>t.stop());return;}await audioContext.current.resume();status(k,'active');
  }else if(k==='screen'){
   if(!navigator.mediaDevices?.getDisplayMedia){status(k,'unavailable');setError('Whole-screen sharing is not supported here. Open the assessment in a desktop browser.');return;}
   screen.current?.getTracks().forEach(t=>t.stop());
   screen.current=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});if(!mounted.current){screen.current.getTracks().forEach(t=>t.stop());return;}
   const surface=screen.current.getVideoTracks()[0]?.getSettings().displaySurface;
   if(!screenSurfaceAllowed(surface)){screen.current.getTracks().forEach(t=>t.stop());screen.current=null;status(k,surface?'denied':'unavailable');setError(surface?'Please select Entire Screen in the sharing dialog, not a tab or window, then press Share.':'This browser cannot verify whole-screen sharing. Try Chrome or Edge on a computer.');return;}status(k,'active');
  }
 }catch(e){if(mounted.current){status(k,'denied');setError(mediaPermissionError(e,k));}}finally{if(mounted.current){setBusy(false);setPreparing('');}}}
 async function begin(){setError('');if(settings.tabs!=='off')status('tabs','active');if(settings.fullscreen!=='off'){
  if(!document.fullscreenEnabled)status('fullscreen','unavailable');else try{await document.documentElement.requestFullscreen();status('fullscreen','active');}catch{status('fullscreen','denied');}
 }
 const next={...current.current,consented:true};update(next);if(!canStartProctoring(settings,next)){setError('A required check is not active. Enable it or use a compatible computer.');return;}started.current=performance.now();onReady();}
 useEffect(()=>{if(!active)return;let cancelled=false;let away:number|null=null;const cooldown=new Map<string,number>();let absent:number|null=null;let gazeAway:number|null=null;
 const emit=(kind:ProctorAlert['kind'],detail:string,duration=0,jpeg?:string|null)=>{const now=performance.now();if(now-(cooldown.get(kind)??-Infinity)<15000)return;cooldown.set(kind,now);alert(kind,detail,duration,jpeg);};
 const left=()=>{if(settings.tabs!=='off'&&away===null)away=performance.now();};
 const back=()=>{if(away!==null&&!document.hidden&&document.hasFocus()){alert('tab-away','Left the assessment window',Math.round(performance.now()-away));away=null;}};
 const visibility=()=>document.hidden?left():back();
 const fs=()=>{setFullscreen(!!document.fullscreenElement);if(settings.fullscreen!=='off'&&!document.fullscreenElement)alert('fullscreen-exit','Left full screen');};
 window.addEventListener('blur',left);window.addEventListener('focus',back);document.addEventListener('visibilitychange',visibility);document.addEventListener('fullscreenchange',fs);setFullscreen(settings.fullscreen==='off'||!!document.fullscreenElement);
 const ended=(k:ProctorCheck,kind:ProctorAlert['kind'])=>()=>{if(!cancelled){status(k,'stopped');alert(kind,`${CHECK_LABELS[k]} stopped`);}};
 const tracks:[MediaStreamTrack,()=>void][]=[];for(const [stream,k,kind] of [[screen.current,'screen','screen-stopped'],[camera.current,'camera','camera-stopped'],[microphone.current,'microphone','microphone-stopped']] as const){for(const track of stream?.getTracks()??[]){const fn=ended(k,kind);tracks.push([track,fn]);track.addEventListener('ended',fn);if(track.readyState==='ended')fn();}}
 let working=false;const loop=window.setInterval(async()=>{if(cancelled||working||!video.current||video.current.readyState<2||!vision.current)return;working=true;try{
 const predictions=await vision.current.objects.detect(video.current);if(cancelled)return;const people=predictions.filter(p=>p.class==='person'&&p.score>=0.6);const device=predictions.find(p=>['cell phone','laptop','book'].includes(p.class)&&p.score>=0.75);
 const now=performance.now();if(settings.camera!=='off'){
  let jpeg:string|null=null;if(device||people.length>1){const{redactedSnapshot}=await import('@/lib/proctor/vision');jpeg=redactedSnapshot(video.current,people);}
  if(device)emit('device',`Possible ${device.class} in camera frame (${Math.round(device.score*100)}% model confidence)`,0,jpeg);
  if(people.length>1)emit('multiple-people',`${people.length} people detected`,0,jpeg);
  if(!people.length){absent??=now;if(now-absent>5000){alert('face-absent','No person detected in camera',Math.round(now-absent));absent=now;}}else absent=null;
 }
 if(current.current.statuses.gaze==='active'&&vision.current.face){const face=vision.current.face.detectForVideo(video.current,now);const landmarks=face.faceLandmarks[0];const nose=landmarks?.[1];const leftEye=landmarks?.[33];const rightEye=landmarks?.[263];const eyeScores=face.faceBlendshapes[0]?.categories??[];const eyeAway=eyeScores.some(c=>c.categoryName.startsWith('eyeLook')&&c.score>0.65);const mid=((leftEye?.x??0)+(rightEye?.x??0))/2;const width=Math.abs((leftEye?.x??0)-(rightEye?.x??0));const looking=!!nose&&width>0&&(Math.abs(nose.x-mid)/width>0.35||eyeAway);
  if(looking){gazeAway??=now;if(now-gazeAway>5000){emit('gaze-away','Estimated looking away from the screen',Math.round(now-gazeAway));gazeAway=now;}}else gazeAway=null;
 }
 }catch{if(!cancelled){status('camera','unavailable');if(settings.gaze!=='off')status('gaze','unavailable');setError('Camera checks paused because detection failed.');}}finally{working=false;}},2500);
 let audio:AudioContext|null=null;let soundTimer:number|undefined;let soundStart:number|null=null;
 if(microphone.current&&current.current.statuses.microphone==='active'){audio=audioContext.current; if(audio){void audio.resume();const source=audio.createMediaStreamSource(microphone.current);const analyser=audio.createAnalyser();analyser.fftSize=1024;source.connect(analyser);const values=new Uint8Array(analyser.fftSize);soundTimer=window.setInterval(()=>{analyser.getByteTimeDomainData(values);const rms=Math.sqrt(values.reduce((n,v)=>n+((v-128)/128)**2,0)/values.length);const now=performance.now();if(rms>0.07){soundStart??=now;if(now-soundStart>3000){emit('sound','Sustained microphone sound (not speaker identification)',Math.round(now-soundStart));soundStart=now;}}else soundStart=null;},250);}}
 return()=>{cancelled=true;clearInterval(loop);if(soundTimer)clearInterval(soundTimer);void audio?.close();tracks.forEach(([track,fn])=>track.removeEventListener('ended',fn));window.removeEventListener('blur',left);window.removeEventListener('focus',back);document.removeEventListener('visibilitychange',visibility);document.removeEventListener('fullscreenchange',fs);};
 // Settings stay fixed throughout an assessment; callbacks read current refs.
 },[active]);
 return <section className="mt-6 rounded-lg border border-border bg-card p-4 sm:p-6" aria-label="Assessment monitoring">
 {!active&&<><p className="flex items-center gap-2 text-sm font-medium text-proof"><ShieldCheck className="size-5"/> Your privacy, made clear</p><h1 className="mt-3 text-3xl">Before you begin</h1><p className="mt-3 max-w-2xl text-sm text-muted-foreground">Checks run on your device. Only timestamped alerts and up to 8 camera pictures with people covered are saved for the employer. No video, audio or screen recordings are saved. Alerts are reviewed by a person, not treated as proof of cheating.</p><p className="mt-2 text-xs text-muted-foreground">Camera models are downloaded to your device. Keep other people and private documents out of view. Microphone checks detect sound only, not who is speaking.</p></>}
 {!active&&<p className="mt-3 rounded-md bg-flag-soft p-3 text-sm">You receive up to three warnings for monitoring alerts or blocked copy, cut, paste and text-drop attempts. The fourth violation ends this assessment and prevents submission. Copying and pasting are disabled during the assessment. This does not automatically reject you for a role.</p>}
 {!active&&embedded&&<p className="mt-3 rounded-md border border-border p-3 text-sm">If device permissions are blocked here, use the editor’s Open preview in new tab control and enable the checks there.</p>}
 {!active&&<p className="mt-3 text-xs text-muted-foreground">Allow camera and microphone when your browser asks. For screen sharing, choose Entire Screen and press Share. Nothing is recorded.</p>}
 <video ref={video} muted playsInline className="mt-3 w-48 rounded-md" aria-label="Your camera preview" hidden={!camera.current}/>
 <div className={`grid gap-3 ${active?'sm:grid-cols-3':'mt-6 sm:grid-cols-2'}`}>{CHECKS.filter(k=>settings[k]!=='off').map(k=><div key={k} role="group" aria-label={CHECK_LABELS[k]} className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-xs"><span>{CHECK_LABELS[k]}{!active&&<span className="mt-1 block text-muted-foreground">{settings[k]}</span>}</span><span className="text-muted-foreground">{report.statuses[k]}</span>{!active&&k!=='tabs'&&k!=='fullscreen'&&<Button size="sm" variant="outline" disabled={busy||report.statuses[k]==='active'} onClick={()=>void enable(k)}>{k==='camera'||k==='gaze'?<Camera/>:k==='screen'?<Monitor/>:<Mic/>}Enable</Button>}</div>)}</div>
 {active&&!fullscreen&&settings.fullscreen!=='off'&&<div role="alert" className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-md bg-flag-soft p-3 text-sm"><span className="flex items-center gap-2"><AlertTriangle className="size-4"/>Please return to full screen.</span><Button variant="outline" size="sm" onClick={()=>void document.documentElement.requestFullscreen().catch(()=>setError('Full screen could not be opened.'))}><Maximize2/>Return to full screen</Button></div>}
 {preparing&&<p role="status" className="mt-3 text-sm text-muted-foreground">{preparing}</p>}
 {error&&<p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
 {!active&&<><label className="mt-5 flex items-start gap-2 text-sm"><input type="checkbox" checked={report.consented} onChange={e=>update({...current.current,consented:e.target.checked})} className="mt-1"/>I agree to the checks and private evidence described above.</label><Button className="mt-4" disabled={busy||!report.consented} onClick={()=>void begin()}>{busy?'Preparing checks…':'Start monitored assessment'}</Button></>}
 </section>;
}
