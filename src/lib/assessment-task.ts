import { z } from 'zod';
export const criterionSchema=z.object({id:z.string().min(1).max(30),label:z.string().min(1).max(100),weight:z.number().int().min(0).max(100)});
export const customTestSchema=z.object({id:z.string().min(1).max(10),name:z.string().min(1).max(100),input:z.string().max(5000),expected:z.string().max(5000)}).refine(t=>{try{JSON.parse(t.input);JSON.parse(t.expected);return true;}catch{return false;}},'Test input and expected output must be valid JSON.');
export const taskDraftSchema=z.object({title:z.string().min(2).max(150),brief:z.string().min(20).max(5000),starterCode:z.string().min(1).max(5000),functionName:z.string().regex(/^[a-zA-Z_$][\w$]*$/),tests:z.array(customTestSchema).min(3).max(12),rubric:z.array(criterionSchema).min(1).max(6)}).refine(t=>t.rubric.reduce((s,c)=>s+c.weight,0)===100,'Rubric weights must total 100.').refine(t=>new Set(t.tests.map(x=>x.id)).size===t.tests.length,'Test IDs must be unique.').refine(t=>new Set(t.rubric.map(x=>x.id)).size===t.rubric.length,'Criterion IDs must be unique.');
export type TaskDraft=z.infer<typeof taskDraftSchema>;
export type AssessmentTask=TaskDraft & {id:string;jobDescription:string;calibrationCode:string;calibrationScore:number|null;published:boolean};
export const LOW_CONFIDENCE=70; export const AUTHENTICITY_BAR=60;
export function needsAIReview(confidence:number|null, authenticity:number|null) { return confidence===null||confidence<LOW_CONFIDENCE||(authenticity!==null&&authenticity<AUTHENTICITY_BAR); }
export function weightedRubric(criteria:{score:number;weight:number}[]){return Math.round(criteria.reduce((n,c)=>n+Math.max(0,Math.min(100,c.score))*c.weight/100,0)*.4);}
