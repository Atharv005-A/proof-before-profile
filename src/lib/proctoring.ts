import { z } from 'zod';
import type { IntegrityFlag } from './integrity';
export const CHECKS = ['fullscreen','tabs','camera','gaze','microphone','screen'] as const;
export type ProctorCheck = typeof CHECKS[number];
export const CHECK_LABELS: Record<ProctorCheck,string> = {fullscreen:'Full screen',tabs:'Tab activity',camera:'Camera devices & people',gaze:'Looking away',microphone:'Microphone sound',screen:'Whole-screen sharing'};
const mode = z.enum(['off','optional','required']);
export const settingsSchema = z.object({fullscreen:mode.default('optional'),tabs:mode.default('optional'),camera:mode.default('optional'),gaze:mode.default('optional'),microphone:mode.default('optional'),screen:mode.default('optional')});
export const DEFAULT_PROCTORING = settingsSchema.parse({});
export type ProctorSettings = z.infer<typeof settingsSchema>;
export const ALERT_KINDS = ['device','multiple-people','face-absent','fullscreen-exit','tab-away','gaze-away','sound','screen-stopped','wrong-screen','camera-stopped','microphone-stopped'] as const;
export const alertSchema = z.object({t:z.number().min(0).max(86400000),kind:z.enum(ALERT_KINDS),detail:z.string().max(400),durationMs:z.number().min(0).max(86400000).default(0),snapshot:z.string().max(300).optional()});
const status = z.enum(['active','unavailable','denied','off','stopped']);
export const reportSchema = z.object({consented:z.boolean(),statuses:z.object({fullscreen:status,tabs:status,camera:status,gaze:status,microphone:status,screen:status}),alerts:z.array(alertSchema).max(200)});
export type ProctorReport = z.infer<typeof reportSchema>;
export type ProctorAlert = z.infer<typeof alertSchema>;
export const snapshotsSchema = z.array(z.object({index:z.number().int().min(0).max(199),jpeg:z.string().max(85000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/)})).max(8);
export const MAX_SNAPSHOTS=8;
export const MAX_ASSESSMENT_WARNINGS=3;
export function assessmentWarningState(violations:number) {
 return {warnings:Math.min(violations,MAX_ASSESSMENT_WARNINGS),terminated:violations>MAX_ASSESSMENT_WARNINGS};
}
export const FULLSCREEN_EXIT_LIMIT=2, TAB_SWITCH_LIMIT=3, GAZE_LIMIT=4, SOUND_LIMIT=3, GAZE_DURATION_MS=5000, ABSENT_DURATION_MS=20000;
export function emptyReport(): ProctorReport {return {consented:false,statuses:{fullscreen:'off',tabs:'off',camera:'off',gaze:'off',microphone:'off',screen:'off'},alerts:[]};}
export function canStartProctoring(settings:ProctorSettings,report:ProctorReport) {return report.consented && CHECKS.every(k=>settings[k]!=='required'||report.statuses[k]==='active');}
const ALERT_CHECK:Record<ProctorAlert['kind'],ProctorCheck> = {device:'camera','multiple-people':'camera','face-absent':'camera','fullscreen-exit':'fullscreen','tab-away':'tabs','gaze-away':'gaze',sound:'microphone','screen-stopped':'screen','wrong-screen':'screen','camera-stopped':'camera','microphone-stopped':'microphone'};
export function analyzeProctoring(report:ProctorReport,settings:ProctorSettings):IntegrityFlag[] {
 const alerts=report.alerts.filter(a=>settings[ALERT_CHECK[a.kind]]!=='off');
 const count=(kind:ProctorAlert['kind'])=>alerts.filter(a=>a.kind===kind).length;
 const flags:IntegrityFlag[]=[];
 const flag=(title:string,detail:string,severity:'high'|'medium')=>flags.push({id:'proctoring-review',title,detail,severity});
 if(count('device'))flag('Possible electronic device','Camera reported a phone or additional laptop. Human verification required.','high');
 if(count('multiple-people'))flag('More than one person','Camera reported multiple people. Human verification required.','high');
 if(count('screen-stopped')||count('wrong-screen'))flag('Screen sharing interrupted','Whole-screen sharing was stopped or the wrong surface was selected.','high');
 if(alerts.filter(a=>a.kind==='face-absent').reduce((n,a)=>n+a.durationMs,0)>ABSENT_DURATION_MS)flag('Person absent','Person missing from the camera for more than 20 seconds total.','high');
 if(count('fullscreen-exit')>=FULLSCREEN_EXIT_LIMIT)flag('Full-screen exits','Left full screen at least twice.','medium');
 if(count('tab-away')>=TAB_SWITCH_LIMIT)flag('Repeated tab switches','Left the assessment at least three times.','medium');
 if(alerts.filter(a=>a.kind==='gaze-away'&&a.durationMs>GAZE_DURATION_MS).length>=GAZE_LIMIT)flag('Repeated looking away','Looked away over five seconds at least four times; this is only an estimate.','medium');
 if(count('sound')>=SOUND_LIMIT)flag('Repeated sustained sound','Microphone detected sustained sound three times; it cannot identify speakers or prove outside help.','medium');
 if(count('camera-stopped')||count('microphone-stopped'))flag('Monitoring interrupted','An active camera or microphone was stopped.','medium');
 return flags;
}
