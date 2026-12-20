import { describe,it,expect } from 'vitest';
import { analyzeProctoring,assessmentWarningState,canStartProctoring,emptyReport,DEFAULT_PROCTORING,type ProctorAlert } from '@/lib/proctoring';
function report(kind:ProctorAlert['kind'],n=1,durationMs=0){return {...emptyReport(),consented:true,alerts:Array.from({length:n},(_,i)=>({t:i*20000,kind,detail:'Observed signal',durationMs}))};}
describe('monitoring review rules',()=>{
 it('allows three warnings and terminates on the fourth violation',()=>{
  expect(assessmentWarningState(0)).toEqual({warnings:0,terminated:false});
  for(const n of [1,2,3])expect(assessmentWarningState(n)).toEqual({warnings:n,terminated:false});
  expect(assessmentWarningState(4)).toEqual({warnings:3,terminated:true});
 });
 for(const kind of ['device','multiple-people','screen-stopped','wrong-screen'] as const)it(`holds ${kind} for human review`,()=>expect(analyzeProctoring(report(kind),DEFAULT_PROCTORING)[0]?.severity).toBe('high'));
 it('holds absence only over twenty seconds total',()=>{expect(analyzeProctoring(report('face-absent',4,5000),DEFAULT_PROCTORING)).toEqual([]);expect(analyzeProctoring(report('face-absent',5,5000),DEFAULT_PROCTORING)[0]?.severity).toBe('high');});
 for(const [kind,limit] of [['fullscreen-exit',2],['tab-away',3],['sound',3]] as const)it(`requires ${limit} ${kind} signals`,()=>{expect(analyzeProctoring(report(kind,limit-1),DEFAULT_PROCTORING)).toEqual([]);expect(analyzeProctoring(report(kind,limit),DEFAULT_PROCTORING)[0]?.severity).toBe('medium');});
 it('requires four gaze episodes longer than five seconds',()=>{expect(analyzeProctoring(report('gaze-away',4,5000),DEFAULT_PROCTORING)).toEqual([]);expect(analyzeProctoring(report('gaze-away',3,6000),DEFAULT_PROCTORING)).toEqual([]);expect(analyzeProctoring(report('gaze-away',4,6000),DEFAULT_PROCTORING)[0]?.severity).toBe('medium');});
 it('does not flag unavailable devices',()=>{const r=emptyReport();r.statuses.camera='unavailable';expect(analyzeProctoring(r,DEFAULT_PROCTORING)).toEqual([]);});
 it('ignores checks turned off by employer',()=>expect(analyzeProctoring(report('device'),{...DEFAULT_PROCTORING,camera:'off'})).toEqual([]));
 it('requires consent and active required checks to start',()=>{const r=emptyReport();expect(canStartProctoring(DEFAULT_PROCTORING,r)).toBe(false);r.consented=true;expect(canStartProctoring(DEFAULT_PROCTORING,r)).toBe(true);const settings={...DEFAULT_PROCTORING,camera:'required' as const};expect(canStartProctoring(settings,r)).toBe(false);r.statuses.camera='active';expect(canStartProctoring(settings,r)).toBe(true);});
});
